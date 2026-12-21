import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { z } from 'zod'
import { query, insert, site, records, clean, configured } from '../../lib/db'
import { check } from '../../lib/schema'
export const config = { api: { bodyParser: { sizeLimit: '3mb' } } }
const hash = (x) =>
  createHmac('sha256', process.env.SESSION_SECRET).update(x).digest('hex')
const kinds = ['message', 'visit', 'media']
const hours = 3600000
const contact = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().email().max(250),
  message: z.string().trim().min(3).max(4000),
  website: z.literal(''),
})
const track = z.object({
  consent: z.literal(true),
  session: z.string().uuid(),
  path: z
    .string()
    .regex(/^\/[a-z0-9/-]*$/)
    .max(240),
  source: z.string().max(150),
  language: z.string().max(32),
  device: z.enum(['Mobile', 'Tablet', 'Desktop']),
  browser: z.string().max(30),
  event: z.enum([
    'Page view',
    'WhatsApp',
    'Inquiry',
    'Résumé',
    'Project',
    'Location shared',
  ]),
  location: z
    .object({
      permission: z.literal(true),
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
      accuracy: z.number().nonnegative(),
    })
    .optional(),
})
async function address(loc) {
  const key = process.env.GEOAPIFY_API_KEY
  if (!key) return 'Address lookup not configured'
  try {
    const params = new URLSearchParams({
      lat: String(loc.lat),
      lon: String(loc.lng),
      format: 'json',
      apiKey: key,
      limit: '1',
    })
    const res = await fetch(
      'https://api.geoapify.com/v1/geocode/reverse?' + params,
      { cache: 'no-store', signal: AbortSignal.timeout(4500) },
    )
    if (res.ok)
      return (
        (await res.json()).results?.[0]?.formatted || 'No nearby address found'
      )
  } catch {}
  return 'Address lookup unavailable'
}
export default async function handler(req, res) {
  const op = req.query.op,
    body = req.body || {}
  res.setHeader('Cache-Control', 'private, no-store')
  const fail = (code, error) => res.status(code).json({ error })
  const done = (data = { ok: true }) => res.status(200).json(data)
  try {
    if (!configured())
      return fail(503, 'Connect PostgreSQL to enable saved data.')
    if (op === 'image' && req.method === 'GET') {
      const [item] = await query(
        "SELECT payload FROM umar_data WHERE kind='media' AND id=$1",
        [String(req.query.id)],
      )
      if (!item) return res.status(404).end()
      const [mime, b64] = JSON.parse(item.payload)
      res.setHeader('Content-Type', mime)
      res.setHeader('Cache-Control', 'public, max-age=86400')
      return res.send(Buffer.from(b64, 'base64'))
    }
    if (
      req.method !== 'POST' ||
      req.headers['x-portfolio'] !== '1' ||
      !req.headers['content-type']?.startsWith('application/json')
    )
      return fail(403, 'Request rejected')
    const secret = process.env.SESSION_SECRET,
      password = process.env.ADMIN_PASSWORD
    if (!secret || secret.length < 32)
      return fail(503, 'Set SESSION_SECRET before using this feature.')
    await clean()
    const ip = process.env.VERCEL
      ? String(
          req.headers['x-vercel-forwarded-for'] ||
            req.headers['x-real-ip'] ||
            'unknown',
        ).split(',')[0]
      : req.socket.remoteAddress
    async function allowed(bucket, max) {
      const id = hash(bucket + ':' + ip + ':' + Math.floor(Date.now() / 600000))
      const [r] = await query(
        "INSERT INTO umar_data(kind,id,payload,stamp) VALUES('limit',$1,'',$2) ON CONFLICT(kind,id) DO UPDATE SET rev=umar_data.rev+1 RETURNING rev",
        [id, Date.now()],
      )
      return r.rev <= max
    }
    if (
      ['login', 'contact', 'track', 'forget'].includes(op) &&
      !(await allowed(
        op,
        { login: 10, contact: 6, track: 180, forget: 15 }[op],
      ))
    )
      return fail(429, 'Please try again in 10 minutes.')
    if (op === 'contact') {
      const v = contact.parse(body)
      if (v.website) return fail(400, 'Invalid form')
      await insert('message', {
        name: v.name,
        email: v.email,
        message: v.message,
        status: 'New',
      })
      return done()
    }
    if (op === 'forget') {
      const session = hash(z.string().uuid().parse(body.session))
      await query("DELETE FROM umar_data WHERE kind='visit' AND id LIKE $1", [
        session + '-%',
      ])
      return done()
    }
    if (op === 'track') {
      const v = track.parse(body),
        key = hash(v.session)
      v.session = key.slice(0, 12)
      if (v.location) {
        if (!(await allowed('loc', 6)))
          return fail(429, 'Too many location requests.')
        v.address = await address(v.location)
      }
      await insert('visit', v, key + '-' + crypto.randomUUID())
      return done()
    }
    if (!password || password.length < 14)
      return fail(503, 'Set a strong ADMIN_PASSWORD first.')
    const cookie = (s, ttl) =>
      res.setHeader(
        'Set-Cookie',
        'umar_admin=' +
          s +
          '; Path=/; HttpOnly; SameSite=Strict; Max-Age=' +
          ttl +
          (process.env.VERCEL || process.env.SITE_URL?.startsWith('https:')
            ? '; Secure'
            : ''),
      )
    const sid = hash((req.cookies.umar_admin || '') + hash(password))
    if (op === 'login') {
      if (
        typeof body.password !== 'string' ||
        !timingSafeEqual(
          Buffer.from(hash(body.password)),
          Buffer.from(hash(password)),
        )
      )
        return fail(401, 'Incorrect password.')
      const token = randomBytes(32).toString('hex')
      await insert('session', {}, hash(token + hash(password)))
      cookie(token, 28800)
      return done()
    }
    await query("DELETE FROM umar_data WHERE kind='session' AND stamp<$1", [
      Date.now() - 8 * hours,
    ])
    if (
      !req.cookies.umar_admin ||
      !(
        await query("SELECT id FROM umar_data WHERE kind='session' AND id=$1", [
          sid,
        ])
      ).length
    )
      return fail(401, 'Sign in to continue.')
    if (op === 'logout') {
      await query("DELETE FROM umar_data WHERE kind='session' AND id=$1", [sid])
      cookie('', 0)
      return done()
    }
    if (op === 'dashboard') {
      const [data, visits, messages, media] = await Promise.all([
        site(),
        records('visit'),
        records('message'),
        records('media'),
      ])
      return done({
        ...data,
        visits,
        messages,
        media,
        geo: !!process.env.GEOAPIFY_API_KEY,
      })
    }
    if (op === 'save') {
      try {
        check(body.data)
      } catch (e) {
        return fail(400, e.message)
      }
      const [r] = await query(
        "UPDATE umar_data SET payload=$1,rev=rev+1,stamp=$2 WHERE kind='site' AND id='main' AND rev=$3 RETURNING rev",
        [
          JSON.stringify(body.data),
          Date.now(),
          z.number().int().parse(body.rev),
        ],
      )
      return r
        ? done({ rev: r.rev })
        : fail(409, 'Content changed in another tab. Reload before editing.')
    }
    if (op === 'remove' && kinds.includes(body.kind)) {
      await query('DELETE FROM umar_data WHERE kind=$1 AND id=$2', [
        body.kind,
        z.string().parse(body.id),
      ])
      return done()
    }
    if (op === 'purge') {
      await query("DELETE FROM umar_data WHERE kind='visit'")
      return done()
    }
    if (op === 'status') {
      const [old] = await query(
        "SELECT payload FROM umar_data WHERE kind='message' AND id=$1",
        [String(body.id)],
      )
      if (!old) return fail(404, 'Message missing')
      await query(
        "UPDATE umar_data SET payload=$1 WHERE kind='message' AND id=$2",
        [
          JSON.stringify({
            ...JSON.parse(old.payload),
            status: z.enum(['New', 'In progress', 'Closed']).parse(body.status),
          }),
          body.id,
        ],
      )
      return done()
    }
    if (op === 'upload') {
      const match = String(body.image).match(
        /^data:(image\/(?:jpeg|png|webp));base64,([a-zA-Z0-9+/=]+)$/,
      )
      if (!match || Buffer.byteLength(match[2], 'base64') > 2000000)
        return fail(400, 'Use JPEG, PNG or WebP up to 2 MB.')
      const signature = Buffer.from(match[2], 'base64')
        .subarray(0, 12)
        .toString('hex')
      if (!(
        (match[1] === 'image/png' &&
          signature.startsWith('89504e470d0a1a0a')) ||
        (match[1] === 'image/jpeg' && signature.startsWith('ffd8ff')) ||
        (match[1] === 'image/webp' && /^52494646.{8}57454250$/.test(signature))
      ))
        return fail(400, 'Invalid image format.')
      const id = await insert('media', [match[1], match[2]])
      return done({ id })
    }
    return fail(404, 'Unknown operation')
  } catch (e) {
    if (e instanceof z.ZodError) return fail(400, 'Check the submitted fields.')
    console.error('Portfolio operation failed', op, e.code || e.name)
    return fail(
      500,
      'Unable to complete this action. Check the database and try again.',
    )
  }
}

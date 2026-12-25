import postgres from 'postgres'
import fs from 'node:fs'
import { createRequire } from 'node:module'
import seed from './seed.json'
export const configured = () =>
  !!process.env.DATABASE_URL || !process.env.VERCEL
async function init() {
  let run
  if (process.env.DATABASE_URL) {
    const sql = postgres(process.env.DATABASE_URL, {
      max: 2,
      prepare: false,
      idle_timeout: 15,
      connect_timeout: 8,
      onnotice: () => {},
    })
    run = (q, p = []) => sql.unsafe(q, p)
  } else {
    if (!configured()) throw Error('Database not connected')
    fs.mkdirSync('.data', { recursive: true })
    const { DatabaseSync } = createRequire(process.cwd() + '/package.json')(
      'node:sqlite',
    )
    const db = new DatabaseSync('.data/site.sqlite')
    db.exec('PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000')
    run = async (q, p = []) => {
      const args = []
      const stmt = db.prepare(
        q.replace(/\$(\d+)/g, (_, i) => {
          args.push(p[Number(i) - 1])
          return '?'
        }),
      )
      return stmt.all(...args)
    }
  }
  await run(
    'CREATE TABLE IF NOT EXISTS umar_data (kind TEXT, id TEXT, payload TEXT NOT NULL, stamp BIGINT NOT NULL, rev INTEGER DEFAULT 1, PRIMARY KEY(kind,id))',
  )
  await run('CREATE INDEX IF NOT EXISTS umar_time ON umar_data(kind,stamp)')
  await run(
    "INSERT INTO umar_data(kind,id,payload,stamp) VALUES('site','main',$1,$2) ON CONFLICT DO NOTHING",
    [JSON.stringify(seed), Date.now()],
  )
  return run
}
export async function query(q, p) {
  const run = await (globalThis.umarDB ??= init().catch((e) => {
    delete globalThis.umarDB
    throw e
  }))
  return run(q, p)
}
export async function site() {
  if (!configured()) return { data: seed, rev: 0 }
  let [r] = await query(
    "SELECT payload,rev FROM umar_data WHERE kind='site' AND id='main'",
  )
  // Update the old default hero once, preserving existing dashboard edits.
  const data = JSON.parse(r.payload)
  const hero = data.hero?.find((x) => x.id === 'hero-0')
  const replacement = seed.hero.find((x) => x.id === 'hero-0')
  const legacy = {
    "title": "I can help you",
    "phrases": "restore your site.\nfix checkout.\nlaunch a store.\ncut manual work.",
    "description": "I build online stores and automate the work after checkout, from invoices to follow-up emails. When a checkout fails or a site goes down, I check both the website and the server and test the fix as a customer.",
    "status": "Available for work",
    "button": "Tell me what you need",
    "secondary": "See my work",
    "proof": "Busuyi Guitar · 158 tables imported, 335+ videos converted",
    "link": "/work/legacy-server-recovery/"
  }
  if (hero && replacement && hero.title === legacy.title && hero.phrases === legacy.phrases) {
    for (const key of Object.keys(legacy)) {
      if (hero[key] === legacy[key]) hero[key] = replacement[key]
    }
    const [saved] = await query(
      "UPDATE umar_data SET payload=$1, stamp=$2, rev=rev+1 WHERE kind='site' AND id='main' AND rev=$3 RETURNING rev",
      [JSON.stringify(data), Date.now(), r.rev],
    )
    if (saved) return { data, rev: saved.rev }
    // A simultaneous dashboard save wins. Read its latest state.
    ;[r] = await query("SELECT payload,rev FROM umar_data WHERE kind='site' AND id='main'")
    return { data: JSON.parse(r.payload), rev: r.rev }
  }
  return { data, rev: r.rev }
}
export async function published() {
  const { data } = await site()
  const out = Object.fromEntries(
    Object.entries(data).map(([k, list]) => [k, list.filter((x) => !x.hidden)]),
  )
  for (const k of [
    'work',
    'services',
    'skills',
    'profiles',
    'reviews',
    'about',
    'contact',
  ])
    if (!out.sections.some((x) => x.key === k)) out[k] = []
  return out
}
export async function insert(kind, data, id = crypto.randomUUID()) {
  await query(
    'INSERT INTO umar_data(kind,id,payload,stamp) VALUES($1,$2,$3,$4)',
    [kind, id, JSON.stringify(data), Date.now()],
  )
  return id
}
export async function clean() {
  const day = 86400000
  await query(
    "DELETE FROM umar_data WHERE (kind='visit' AND stamp<$1) OR (kind='limit' AND stamp<$2) OR (kind='message' AND stamp<$3)",
    [Date.now() - 30 * day, Date.now() - day, Date.now() - 180 * day],
  )
}
export async function records(kind) {
  const data = await query(
    "SELECT id,stamp,rev,CASE WHEN kind='media' THEN '' ELSE payload END AS payload FROM umar_data WHERE kind=$1 ORDER BY stamp DESC LIMIT 1000",
    [kind],
  )
  return data.map((r) => ({
    ...JSON.parse(r.payload || '{}'),
    id: r.id,
    date: new Date(Number(r.stamp)).toISOString(),
    rev: r.rev,
  }))
}

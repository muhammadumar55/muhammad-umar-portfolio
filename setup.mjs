import { randomBytes } from 'node:crypto'
import { writeFileSync } from 'node:fs'
const secret = () => randomBytes(32).toString('hex')
writeFileSync('.env.local', [
  'SITE_URL=http://localhost:3000',
  'ADMIN_PASSWORD=' + secret(),
  'SESSION_SECRET=' + secret(),
  'CRON_SECRET=' + secret(),
  'DATABASE_URL=',
  'GEOAPIFY_API_KEY=',
  ''
].join('\n'), { flag: 'wx', mode: 0o600 })
console.log('Created .env.local. Use ADMIN_PASSWORD from this private file to sign in at /admin/.')

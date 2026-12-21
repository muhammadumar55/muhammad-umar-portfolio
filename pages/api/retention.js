import { configured, clean } from '../../lib/db'
export default async function cleanup(req, res) {
  if (
    !process.env.CRON_SECRET ||
    req.headers.authorization !== 'Bearer ' + process.env.CRON_SECRET
  )
    return res.status(401).end()
  if (configured()) await clean()
  res.status(204).end()
}

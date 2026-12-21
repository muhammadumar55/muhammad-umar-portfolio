import { base } from '../lib/origin'
export async function getServerSideProps({ res }) {
  res.setHeader('Content-Type', 'text/plain')
  res.end(
    'User-agent: *\nDisallow: /admin\nDisallow: /api/\nAllow: /api/image/\nSitemap: ' +
      base +
      '/sitemap.xml\n',
  )
  return { props: {} }
}
export default function Robots() {
  return null
}

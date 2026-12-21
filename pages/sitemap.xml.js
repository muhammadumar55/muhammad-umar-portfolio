import { published } from '../lib/db'
import { base } from '../lib/origin'
export async function getServerSideProps({ res }) {
  const data = await published()
  const paths = [
    '/',
    ...['work', 'services'].flatMap((k) =>
      data[k].map((x) => '/' + k + '/' + x.slug + '/'),
    ),
  ]
  res.setHeader('Content-Type', 'application/xml')
  res.end(
    '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      paths.map((p) => '<url><loc>' + base + p + '</loc></url>').join('') +
      '</urlset>',
  )
  return { props: {} }
}
export default function Sitemap() {
  return null
}

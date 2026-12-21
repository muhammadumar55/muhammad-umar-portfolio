import '../styles/site.css'
import '../styles/admin.css'
export default function App({ Component, pageProps, router }) {
  return <Component key={router.asPath.split('#')[0]} {...pageProps} />
}

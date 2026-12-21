import Head from 'next/head'
import { useEffect, useState, cloneElement } from 'react'
import { published, configured } from '../lib/db'
import { base } from '../lib/origin'
import { lines } from '../lib/schema'
import { api } from '../lib/client'
import Privacy, { track } from '../components/Privacy'

export async function getServerSideProps({ params, res }) {
  const route = params?.route || [],
    [kind, slug] = route
  if (
    route.length &&
    (route.length !== 2 || !['work', 'services'].includes(kind))
  )
    return { notFound: true }
  const data = await published()
  const item = kind ? data[kind].find((x) => x.slug === slug) : null
  if (kind && !item) return { notFound: true }
  res.setHeader('Cache-Control', 'private, no-store')
  const ready = configured() && !!(process.env.SESSION_SECRET?.length >= 32)
  if (item) {
    data.reviews = []
    data.hero = []
    data.work = data.work.map(({ id, title, slug }) => ({ id, title, slug }))
    data.services = data.services.map(({ id, title, slug }) => ({
      id,
      title,
      slug,
    }))
  }
  return {
    props: {
      data,
      kind: kind || '',
      item,
      origin: base,
      ready,
      geo: !!process.env.GEOAPIFY_API_KEY,
      preview: process.env.VERCEL_ENV === 'preview',
    },
  }
}
const first = (x) => lines(x.gallery)[0] || x.image
const path = (k, x) => '/' + k + '/' + x.slug + '/'
function Meta({ data, kind, item, origin, preview }) {
  const s = data.settings[0],
    title = item ? item.seoTitle || item.title + ' | ' + s.title : s.seoTitle,
    description = item?.metaDescription || item?.description || s.description,
    url = origin + (item ? path(kind, item) : '/')
  const image = new URL(
    (item && first(item)) || s.image || '/assets/orbit.png',
    origin,
  ).href
  const person = {
    '@type': 'Person',
    '@id': origin + '/#person',
    name: s.title,
    jobTitle: s.role,
    url: origin + '/',
    sameAs: data.profiles
      .map((p) => p.url)
      .filter((v) => v.startsWith('https:')),
    knowsAbout: data.skills.map((x) => x.title),
  }
  const graph = [
    person,
    { '@type': 'WebSite', name: s.title, url: origin + '/' },
    item
      ? {
          '@type': kind === 'work' ? 'CreativeWork' : 'Service',
          name: item.title,
          url,
          description,
          image,
          [kind === 'work' ? 'creator' : 'provider']: { '@id': person['@id'] },
        }
      : { '@type': 'ProfilePage', url, mainEntity: { '@id': person['@id'] } },
  ]
  if (item)
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [s.title, item.title].map((name, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name,
        item: i ? url : origin + '/',
      })),
    })
  return (
    <Head>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <link rel="icon" href={s.icon || '/favicon.svg'} />
      <meta
        name="robots"
        content={
          preview ? 'noindex,nofollow' : 'index,follow,max-image-preview:large'
        }
      />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={image} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={image} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@graph': graph,
          }).replaceAll('<', '\\u003c'),
        }}
      />
    </Head>
  )
}
function Hero({ x, s, index }) {
  const phrases = lines(x.phrases),
    [n, next] = useState(0)
  useEffect(() => {
    if (
      phrases.length < 2 ||
      matchMedia('(prefers-reduced-motion:reduce)').matches
    )
      return
    const t = setInterval(() => next((v) => (v + 1) % phrases.length), 3500)
    return () => clearInterval(t)
  }, [phrases.length])
  const H = index ? 'h2' : 'h1'
  return (
    <section className="hero wrap">
      <div className="intro">
        <div className="eyebrow">
          <i />
          {s.title} &nbsp; / &nbsp; {x.status}
        </div>
        <H>
          {x.title}
          <br />
          <em key={n}>{phrases[n]}</em>
        </H>
        <strong>{s.role}</strong>
        <p>{x.description}</p>
        <div className="actions">
          <a className="btn primary" href={x.url}>
            {x.button}
          </a>
          {x.secondary && (
            <a className="btn" href="/#work">
              {x.secondary}
            </a>
          )}
        </div>
        {x.proof && (
          <a className="proof" href={x.link}>
            {x.proof}
          </a>
        )}
      </div>
      {x.image && (
        <img className="orbit" src={x.image} alt="" fetchPriority="high" />
      )}
    </section>
  )
}
function Rail({ children, still = false }) {
  const moving = !still && children.length > 3
  return (
    <div
      style={{ '--speed': Math.max(40, children.length * 11) + 's' }}
      className={'rail ' + (moving ? 'moving' : '')}
    >
      <div className="run">{children}</div>
      {moving && (
        <div className="run" aria-hidden="true">
          {children.map((c) => cloneElement(c, { tabIndex: -1 }))}
        </div>
      )}
    </div>
  )
}
function Work({ items }) {
  const [q, search] = useState(''),
    [cat, set] = useState('All'),
    [all, expand] = useState(false)
  const filtered = items.filter(
    (x) =>
      (cat === 'All' || x.category === cat) &&
      [x.title, x.description, x.body, x.category]
        .join(' ')
        .toLowerCase()
        .includes(q.toLowerCase()),
  )
  return (
    <>
      <input
        className="search"
        aria-label="Search projects"
        placeholder="Search projects or problems"
        value={q}
        onChange={(e) => search(e.target.value)}
      />
      <div className="actions filters">
        {['All', ...new Set(items.map((x) => x.category))].map((k) => (
          <button key={k} aria-pressed={cat === k} onClick={() => set(k)}>
            {k}
          </button>
        ))}
      </div>
      <Rail still={all || !!q}>
        {filtered.map((x) => (
          <a
            className="project"
            key={x.id}
            href={path('work', x)}
            onClick={() => track('Project').catch(() => {})}
          >
            {first(x) ? (
              <img loading="lazy" src={first(x)} alt={x.imageAlt || x.title} />
            ) : (
              <div className="puzzle">9 × 9</div>
            )}
            <small>{x.category}</small>
            <h3>{x.title}</h3>
            <p>{x.description}</p>
          </a>
        ))}
      </Rail>
      {!filtered.length ? (
        <p>No matching projects. Try another search.</p>
      ) : (
        !q &&
        filtered.length > 3 && (
          <button onClick={() => expand(!all)}>
            {all
              ? 'Show carousel'
              : 'View all ' + filtered.length + ' projects'}
          </button>
        )
      )}
    </>
  )
}
function Testimonials({ data }) {
  const [platform, filter] = useState('All')
  return (
    <>
      <div className="actions filters">
        {['All', ...new Set(data.reviews.map((x) => x.platform))].map((x) => (
          <button
            key={x}
            aria-pressed={platform === x}
            onClick={() => filter(x)}
          >
            {x}
          </button>
        ))}
      </div>
      <Rail key={platform}>
        {data.reviews
          .filter((r) => platform === 'All' || r.platform === platform)
          .map((x) => (
            <article className="card" key={x.id}>
              <div className="between">
                <a
                  href={data.profiles.find((p) => p.title === x.platform)?.url}
                >
                  {x.platform}
                </a>
                <span className="stars">
                  {'★'.repeat(Number(x.score || 0))}
                </span>
              </div>
              <blockquote>“{x.quote}”</blockquote>
              <div className="by">
                {x.image && <img loading="lazy" src={x.image} alt="" />}
                {x.title} {x.job && ' · ' + x.job}
              </div>
            </article>
          ))}
      </Rail>
    </>
  )
}
function Contact({ x, ready }) {
  const [status, set] = useState(''),
    [busy, wait] = useState(false)
  async function submit(e) {
    e.preventDefault()
    const form = e.currentTarget
    wait(true)
    try {
      await api('contact', Object.fromEntries(new FormData(form)))
      form.reset()
      set('Thanks! Your message is in my inbox.')
      track('Inquiry').catch(() => {})
    } catch (err) {
      set(err.message)
    } finally {
      wait(false)
    }
  }
  return (
    <div className="split">
      <div>
        <h3>{x.title}</h3>
        <p>{x.description}</p>
        {x.email && (
          <p>
            <a href={'mailto:' + x.email}>{x.email}</a>
          </p>
        )}
        {x.phone && (
          <a
            className="btn"
            href={'https://wa.me/' + x.phone.replace('+', '')}
            onClick={() => track('WhatsApp').catch(() => {})}
          >
            Chat on WhatsApp
          </a>
        )}
      </div>
      {ready && (
        <form onSubmit={submit}>
          <label>
            Name
            <input name="name" autoComplete="name" required maxLength={100} />
          </label>
          <label>
            Email
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={250}
            />
          </label>
          <input name="website" tabIndex={-1} hidden autoComplete="off" />
          <label>
            Message
            <textarea
              name="message"
              rows={5}
              required
              minLength={3}
              maxLength={4000}
            />
          </label>
          <small>
            For replies only. Kept for up to 180 days. Please leave out
            passwords.
          </small>
          <p>
            <button disabled={busy} className="primary">
              {busy ? 'Sending…' : x.button}
            </button>
          </p>
          <div role="status">{status}</div>
        </form>
      )}
    </div>
  )
}
function Section({ section, data, ready }) {
  const k = section.key,
    items = data[k],
    s = data.settings[0]
  if (!items.length) return null
  return (
    <section className="block wrap" id={k}>
      <small className="eyebrow">{section.title}</small>
      <h2>{section.heading}</h2>
      {section.description && <p>{section.description}</p>}
      {k === 'work' && <Work items={items} />}
      {k === 'services' &&
        items.map((x) => (
          <a className="line" key={x.id} href={path(k, x)}>
            <h3>{x.title}</h3>
            <p>{x.description}</p>
            <b>›</b>
          </a>
        ))}
      {k === 'skills' && (
        <>
          {items.map((x) => (
            <div className="line skill" key={x.id}>
              <strong>{x.title}</strong>
              <div>
                <h3>{x.heading}</h3>
                <p>{x.description}</p>
                <small>{x.tools}</small>
              </div>
              {x.url && <a href={x.url}>{x.button || 'View work'}</a>}
            </div>
          ))}
          <div className="ticker">
            {[0, 1].map((i) => (
              <div key={i} aria-hidden="true">
                {items
                  .flatMap((x) => x.tools?.split(',') || [])
                  .map((v, j) => (
                    <span key={j}>✦ &nbsp; {v.trim()}</span>
                  ))}
              </div>
            ))}
          </div>
        </>
      )}
      {k === 'about' &&
        items.map((x) => (
          <div className="split" key={x.id}>
            <div>
              {x.image && <img src={x.image} loading="lazy" alt={x.title} />}
              <h3>{x.title}</h3>
              {s.resume && (
                <a
                  className="btn"
                  href={s.resume}
                  onClick={() => track('Résumé').catch(() => {})}
                >
                  Download résumé
                </a>
              )}
            </div>
            <div>
              <p>{x.body}</p>
              {lines(x.milestones).map((v, i) => (
                <p key={i}>
                  <strong>{v.split('|')[0]}</strong>
                  <br />
                  {v.split('|')[1]}
                </p>
              ))}
            </div>
          </div>
        ))}
      {k === 'profiles' && (
        <Rail>
          {items.map((x) => (
            <a key={x.id} className="card" href={x.url}>
              <strong>{x.title}</strong>
              <h3>{x.metric}</h3>
              <p>{x.description}</p>
            </a>
          ))}
        </Rail>
      )}
      {k === 'reviews' && <Testimonials data={data} />}
      {k === 'contact' &&
        items.map((x) => <Contact key={x.id} x={x} ready={ready} />)}
    </section>
  )
}
function Detail({ item: x, kind, data }) {
  return (
    <article className="wrap detail">
      <a href={'/#' + kind}>{kind === 'work' ? 'All projects' : 'Services'}</a>
      <h1>{x.title}</h1>
      <p>{x.description}</p>
      {first(x) && <img src={first(x)} alt={x.imageAlt || x.title} />}
      <p>{x.body}</p>
      {lines(x.gallery)
        .slice(1)
        .map((src, i) => (
          <img
            key={i}
            loading="lazy"
            src={src}
            alt={x.title + ' screenshot ' + (i + 2)}
          />
        ))}
      {lines(x.links).map((url) => (
        <p key={url}>
          <a href={url}>{url}</a>
        </p>
      ))}
      {data.work
        .filter((w) => lines(x.related).includes(w.slug))
        .map((w) => (
          <p key={w.id}>
            <a href={path('work', w)}>Case study · {w.title}</a>
          </p>
        ))}
      {data.contact.length > 0 && (
        <a className="btn primary" href="/#contact">
          Discuss your project
        </a>
      )}
    </article>
  )
}
export default function Site(props) {
  const { data, item, ready, geo } = props,
    s = data.settings[0],
    [open, toggle] = useState(false)
  return (
    <div className="site" style={{ '--accent': s.accent }}>
      <Meta {...props} />
      <header>
        <div className="wrap between">
          <a className="logo" href="/" aria-label={s.title}>
            {s.title
              .split(' ')
              .map((n) => n[0])
              .join('')}
            <b>.</b>
          </a>
          <nav className={open ? 'open' : ''}>
            {data.sections
              .filter((x) => data[x.key].length)
              .map((x) => (
                <a
                  key={x.key}
                  onClick={() => toggle(false)}
                  href={'/#' + x.key}
                >
                  {x.title}
                </a>
              ))}
          </nav>
          <button
            className="menu"
            aria-expanded={open}
            onClick={() => toggle(!open)}
          >
            Menu
          </button>
        </div>
      </header>
      <main>
        {item ? (
          <Detail {...props} />
        ) : (
          <>
            {data.hero.length ? (
              data.hero.map((x, i) => <Hero key={x.id} x={x} s={s} index={i} />)
            ) : (
              <h1 className="wrap">{s.title}</h1>
            )}
            <div className="wrap networks">
              {data.profiles.map((p) => (
                <a href={p.url} key={p.id}>
                  {p.title}
                </a>
              ))}
            </div>
            {data.sections.map((x) => (
              <Section key={x.id} section={x} data={data} ready={ready} />
            ))}
          </>
        )}
      </main>
      <footer className="wrap between">
        <span>
          © {new Date().getFullYear()} {s.footer || s.title}
        </span>
        {ready && <Privacy geo={geo} />}
        <a href="#">Back to top </a>
      </footer>
    </div>
  )
}

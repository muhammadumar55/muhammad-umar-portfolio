import Head from 'next/head'
import { useState, useEffect } from 'react'
import { api, mediaURL } from '../lib/client'
import { fields, labels, required, check, lines } from '../lib/schema'
const menus = {
  overview: 'Overview',
  messages: 'Inbox',
  visits: 'Visitors',
  ...labels,
  media: 'Media library',
}
const hints = {
  slug: 'Unique lowercase URL segment, e.g. server-recovery',
  gallery: 'One image URL per line. First image is the cover.',
  links: 'One source URL per line',
  related: 'Portfolio slugs, one per line',
  milestones: 'One per line, e.g. 2026 | Project milestone',
  score: '0 for unrated, 1–5 for stars',
  phrases: 'One animated phrase per line',
  phone: 'Include country code, digits only',
  url: 'HTTPS link or /local/path/',
  platform: 'Match a platform name',
  key: 'Section to display',
  image: 'Image URL or upload a file',
  icon: 'Favicon URL',
  resume: 'PDF URL',
  metaDescription: 'Suggested length 140–160 characters',
}
const readable = (s) =>
  s
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (v) => v.toUpperCase())
    .replace('Seo', 'SEO')
const date = (s) =>
  new Date(s).toLocaleString('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })
const csv = (rows) => {
  const cols = [...new Set(rows.flatMap(Object.keys))]
  const val = (x) =>
    '"' +
    String(typeof x === 'object' ? JSON.stringify(x) : (x ?? ''))
      .replace(/^[\s]*[=+@-]/, "' $&")
      .replaceAll('"', '""') +
    '"'
  download(
    'portfolio.csv',
    [cols, ...rows.map((r) => cols.map((k) => r[k]))]
      .map((row) => row.map(val).join(','))
      .join('\r\n'),
    'text/csv',
  )
}
function download(name, data, type = 'application/json') {
  const a = document.createElement('a')
  a.download = name
  a.href = URL.createObjectURL(new Blob([data], { type }))
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 500)
}
async function upload(file) {
  if (!file || file.size > 2000000) throw Error('Choose a photo up to 2 MB.')
  const image = await new Promise((ok, no) => {
    let r = new FileReader()
    r.onload = () => ok(r.result)
    r.onerror = no
    r.readAsDataURL(file)
  })
  return mediaURL((await api('upload', { image })).id)
}
function Breakdown({ title, items, field }) {
  const counts = new Map()
  for (const x of items) counts.set(x[field], (counts.get(x[field]) || 0) + 1)
  const list = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5)
  return (
    <section className="panel">
      <h3>{title}</h3>
      {!list.length && <p>No opt-in activity yet.</p>}
      {list.map(([name, n]) => (
        <div className="breakdown" key={name}>
          <div className="between">
            <small>{name}</small>
            <b>{n}</b>
          </div>
          <div style={{ width: (100 * n) / items.length + '%' }} />
        </div>
      ))}
    </section>
  )
}
function Overview({ db, go }) {
  const events = db.visits,
    views = events.filter((x) => x.event === 'Page view')
  const days = Array.from({ length: 7 }, (_, i) => {
    let day = new Date(Date.now() - (6 - i) * 86400000)
    return [
      day.toISOString().slice(5, 10),
      views.filter(
        (x) => x.date.slice(0, 10) === day.toISOString().slice(0, 10),
      ).length,
    ]
  })
  const max = Math.max(1, ...days.map((d) => d[1]))
  return (
    <>
      <div className="stats">
        {[
          ['Page views', views.length, 'visits'],
          ['Sessions', new Set(events.map((x) => x.session)).size, 'visits'],
          [
            'New inquiries',
            db.messages.filter((m) => m.status === 'New').length,
            'messages',
          ],
          ['Projects', db.data.work.length, 'work'],
        ].map(([k, n, t]) => (
          <button key={k} onClick={() => go(t)}>
            <span>{k}</span>
            <strong>{n}</strong>
          </button>
        ))}
      </div>
      <div className="panels">
        <section className="panel">
          <h3>Page views</h3>
          <p>Last seven days · UTC</p>
          <div className="bars">
            {days.map(([d, n]) => (
              <div key={d}>
                <small>{n}</small>
                <i style={{ height: 3 + (125 * n) / max }} />
                <small>{d}</small>
              </div>
            ))}
          </div>
        </section>
        <section className="panel">
          <h3>Latest inquiries</h3>
          {db.messages.slice(0, 4).map((m) => (
            <button key={m.id} className="mini" onClick={() => go('messages')}>
              {m.name} · {m.status}
              <small>{date(m.date)}</small>
            </button>
          ))}
          {!db.messages.length && (
            <p>Contact form messages will appear here.</p>
          )}
        </section>
      </div>
      <div className="panels">
        <Breakdown title="Popular pages" items={views} field="path" />
        <Breakdown title="Referral domains" items={views} field="source" />
        <Breakdown
          title="Visitor actions"
          items={events.filter((e) => e.event !== 'Page view')}
          field="event"
        />
        <Breakdown title="Devices" items={views} field="device" />
      </div>
      <section className="panel">
        <h3>Tracking preferences</h3>
        <p>
          Only opted-in activity is recorded. Counts use the latest 1,000 events
          within 30 days. Sessions represent browser tabs, not individual
          people. Location sharing is optional.
        </p>
        <p>
          {db.geo
            ? 'Geoapify key configured.'
            : 'Set GEOAPIFY_API_KEY to resolve new coordinates to nearby addresses.'}
        </p>
        <a href="/sitemap.xml" target="_blank" rel="noreferrer">
          View sitemap ↗
        </a>
      </section>
    </>
  )
}
function Activity({ db, tab, run, filter }) {
  const visits = tab === 'visits',
    list = db[tab].filter((r) =>
      JSON.stringify(r).toLowerCase().includes(filter.toLowerCase()),
    )
  return (
    <>
      <div className="between">
        <small>
          {list.length} records · latest 1,000 · {visits ? '30' : '180'} day
          retention
        </small>
        <div className="actions">
          <button disabled={!list.length} onClick={() => csv(list)}>
            Export CSV
          </button>
          {visits && (
            <button
              className="warn"
              onClick={() =>
                confirm(
                  'Permanently delete all visitor records, including filtered records?',
                ) && run('purge')
              }
            >
              Clear all visits
            </button>
          )}
        </div>
      </div>
      {visits && (
        <p>
          Location readings are estimates. Address lookup by{' '}
          <a href="https://www.geoapify.com/">Geoapify</a> with ©{' '}
          <a href="https://www.openstreetmap.org/copyright">
            OpenStreetMap contributors
          </a>
          .
        </p>
      )}
      {!list.length && <p className="panel">No matching records yet.</p>}
      {list.map((r) => (
        <section className="panel" key={r.id}>
          <div className="between">
            <strong>{visits ? r.event : r.name}</strong>
            <small>{date(r.date)}</small>
          </div>
          {visits ? (
            <>
              <p>
                {r.path} · {r.browser} · {r.device} · {r.language}
                <br />
                From {r.source} · Session {r.session}
              </p>
              {r.location ? (
                <div className="geo">
                  <strong>{r.address}</strong>
                  <p>
                    {r.location.lat}, {r.location.lng} · ±
                    {Math.ceil(r.location.accuracy)} m
                  </p>
                  <a
                    target="_blank"
                    rel="noreferrer"
                    href={
                      'https://www.openstreetmap.org/?mlat=' +
                      r.location.lat +
                      '&mlon=' +
                      r.location.lng
                    }
                  >
                    View on OpenStreetMap ↗
                  </a>
                </div>
              ) : (
                <small>No location attached</small>
              )}
            </>
          ) : (
            <>
              <a href={'mailto:' + r.email}>{r.email}</a>
              <p>{r.message}</p>
              <select
                aria-label="Inquiry status"
                value={r.status}
                onChange={(e) =>
                  run('status', { id: r.id, status: e.target.value })
                }
              >
                {['New', 'In progress', 'Closed'].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </>
          )}
          <div className="actions">
            <button
              className="warn"
              onClick={() =>
                confirm('Permanently delete this record?') &&
                run('remove', { kind: visits ? 'visit' : 'message', id: r.id })
              }
            >
              Delete
            </button>
          </div>
        </section>
      ))}
    </>
  )
}
function Editor({ tab, row, save, cancel, db }) {
  const [v, set] = useState(row),
    [busy, setBusy] = useState(false),
    [error, report] = useState('')
  const change = (key, val) => set((x) => ({ ...x, [key]: val }))
  async function attach(k, f) {
    if (!f) return
    setBusy(true)
    report('')
    try {
      let u = await upload(f)
      change(k, k === 'gallery' ? [v[k], u].filter(Boolean).join('\n') : u)
    } catch (e) {
      report(e.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <form
      className="panel editor"
      onSubmit={async (e) => {
        e.preventDefault()
        setBusy(true)
        try {
          await save(v)
        } catch (err) {
          report(err.message)
        } finally {
          setBusy(false)
        }
      }}
    >
      <div className="between">
        <h3>
          {row.id ? 'Edit' : 'Create'} · {labels[tab]}
        </h3>
        <button type="button" onClick={cancel}>
          Cancel
        </button>
      </div>
      <div className="formgrid">
        {fields[tab].split(' ').map((k) => {
          const props = {
            id: 'f-' + k,
            value: v[k] || '',
            onChange: (e) => change(k, e.target.value),
            required: k === 'title' || required[tab]?.includes(k),
          }
          const long = [
            'body',
            'description',
            'gallery',
            'links',
            'quote',
            'milestones',
            'phrases',
            'related',
            'metaDescription',
          ].includes(k)
          const img = ['image', 'gallery', 'icon'].includes(k)
          return (
            <div key={k} className={long ? 'wide' : ''}>
              <label htmlFor={props.id}>
                {k === 'title' && tab === 'reviews'
                  ? 'Client name'
                  : readable(k)}
                {props.required ? ' *' : ''}
              </label>
              {k === 'key' ? (
                <select {...props} disabled={!!row.id}>
                  <option value="">Select section</option>
                  {[
                    'work',
                    'skills',
                    'reviews',
                    'services',
                    'contact',
                    'profiles',
                    'about',
                  ].map((o) => (
                    <option value={o} key={o}>
                      {labels[o]}
                    </option>
                  ))}
                </select>
              ) : long ? (
                <textarea {...props} rows={k === 'body' ? 7 : 3} />
              ) : (
                <input
                  {...props}
                  type={
                    k === 'accent' ? 'color' : k === 'email' ? 'email' : 'text'
                  }
                />
              )}
              {hints[k] && <small>{hints[k]}</small>}
              {img && (
                <>
                  <input
                    type="file"
                    aria-label={'Upload ' + k}
                    disabled={busy}
                    accept="image/png,image/jpeg,image/webp"
                    onChange={(e) => attach(k, e.target.files[0])}
                  />
                  <div className="thumbs">
                    {lines(v[k])
                      .filter(
                        (u) =>
                          u.startsWith('/assets/') ||
                          u.startsWith('/api/image/'),
                      )
                      .map((u, i) => (
                        <img src={u} key={i} alt="" />
                      ))}
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>
      {tab !== 'settings' && (
        <label>
          <input
            type="checkbox"
            checked={!!v.hidden}
            onChange={(e) => change('hidden', e.target.checked)}
          />{' '}
          Keep hidden from visitors
        </label>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="actions">
        <button className="primary" disabled={busy}>
          {busy ? 'Working…' : 'Save changes'}
        </button>
        <button type="button" onClick={cancel}>
          Cancel
        </button>
      </div>
    </form>
  )
}
export default function Admin() {
  const [db, set] = useState(),
    [tab, choose] = useState('overview'),
    [err, error] = useState(''),
    [row, edit] = useState(),
    [filter, search] = useState(''),
    [busy, lock] = useState(false),
    [note, notify] = useState('')
  const go = (k) => {
    choose(k)
    edit(null)
    search('')
    error('')
    notify('')
    window.scrollTo(0, 0)
  }
  async function refresh() {
    try {
      set(await api('dashboard'))
      error('')
    } catch (e) {
      set(null)
      error(e.status === 401 ? '' : e.message)
    }
  }
  useEffect(() => {
    refresh()
  }, [])
  async function run(op, body) {
    lock(true)
    notify('')
    try {
      await api(op, body)
      if (op === 'logout') {
        set(null)
        go('overview')
      } else {
        await refresh()
        notify(op === 'login' ? '' : 'Saved')
      }
    } catch (e) {
      error(e.message)
    } finally {
      lock(false)
    }
  }
  async function save(list) {
    const data = check({ ...db.data, [tab]: list })
    const { rev } = await api('save', { data, rev: db.rev })
    set({ ...db, data, rev })
    edit(null)
    error('')
    notify('Changes saved.')
    window.scrollTo(0, 0)
  }
  const items = db?.data[tab]
  const update = async (v) => {
    const list = items.slice()
    if (v.id) list[items.findIndex((x) => x.id === v.id)] = v
    else list.unshift({ ...v, id: crypto.randomUUID() })
    await save(list)
  }
  const move = async (i, j) => {
    const list = items.slice()
    list.splice(j, 0, ...list.splice(i, 1))
    await save(list)
  }
  const attempt = async (fn) => {
    lock(true)
    try {
      await fn()
    } catch (e) {
      error(e.message)
    } finally {
      lock(false)
    }
  }
  return (
    <div className="admin">
      <Head>
        <title>Portfolio studio</title>
        <meta name="robots" content="noindex,nofollow" />
      </Head>
      {!db ? (
        <div className="auth">
          <form
            className="panel"
            onSubmit={async (e) => {
              e.preventDefault()
              const password = e.currentTarget.password.value
              await run('login', { password })
            }}
          >
            <a className="logo" href="/">
              MU<b>.</b>
            </a>
            <h1>Portfolio studio</h1>
            {err && <p role="alert">{err}</p>}
            {db === undefined ? (
              'Loading…'
            ) : (
              <>
                <label>
                  Admin password
                  <input
                    type="password"
                    name="password"
                    required
                    autoComplete="current-password"
                  />
                </label>
                <button className="primary" disabled={busy}>
                  Sign in
                </button>
              </>
            )}
          </form>
        </div>
      ) : (
        <div className="desk">
          <aside>
            <div className="brand">
              <a href="/" className="logo">
                MU<b>.</b>
              </a>{' '}
              Portfolio studio
            </div>
            <div className="tabs">
              {Object.entries(menus).map(([key, title]) => (
                <button
                  key={key}
                  aria-pressed={key === tab}
                  onClick={() => go(key)}
                >
                  {title}
                  <span>
                    {db.data[key]?.length ??
                      (key === 'messages'
                        ? db.messages.filter((x) => x.status === 'New').length
                        : '')}
                  </span>
                </button>
              ))}
            </div>
            <button onClick={() => run('logout')}>Sign out</button>
          </aside>
          <main>
            <div className="between">
              <small>{db.data.settings[0].title} / Admin</small>
              <div className="actions">
                <button onClick={refresh} disabled={busy || !!row}>
                  Refresh
                </button>
                <a target="_blank" rel="noreferrer" href="/">
                  View site
                </a>
              </div>
            </div>
            <h1>{menus[tab]}</h1>
            {err && <p role="alert">{err}</p>}
            {note && <p role="status">{note}</p>}
            {tab === 'overview' && <Overview db={db} go={go} />}
            {!row &&
              tab !== 'overview' &&
              tab !== 'media' &&
              tab !== 'settings' && (
                <div className="between controls">
                  <input
                    placeholder={'Search ' + menus[tab].toLowerCase()}
                    aria-label="Search"
                    type="search"
                    value={filter}
                    onChange={(e) => search(e.target.value)}
                  />
                  {items && (
                    <button
                      className="primary"
                      onClick={() => {
                        edit({})
                        notify('')
                      }}
                    >
                      + Add entry
                    </button>
                  )}
                </div>
              )}
            {['visits', 'messages'].includes(tab) && (
              <Activity db={db} tab={tab} run={run} filter={filter} />
            )}
            {tab === 'media' && (
              <>
                <p>
                  Upload a JPEG, PNG or WebP up to 2 MB. Copy the URL into any
                  image field. Removing a file breaks existing references.
                </p>
                <input
                  aria-label="Upload image"
                  type="file"
                  disabled={busy}
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) =>
                    attempt(async () => {
                      await upload(e.target.files[0])
                      await refresh()
                    })
                  }
                />
                <div className="media">
                  {db.media.map((m) => (
                    <div className="panel" key={m.id}>
                      <img src={mediaURL(m.id)} alt="Uploaded media" />
                      <button
                        onClick={() =>
                          attempt(async () => {
                            await navigator.clipboard.writeText(mediaURL(m.id))
                            notify('URL copied')
                          })
                        }
                      >
                        Copy URL
                      </button>
                      <button
                        className="warn"
                        onClick={() =>
                          confirm('Delete this file?') &&
                          run('remove', { kind: 'media', id: m.id })
                        }
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </>
            )}
            {items &&
              (row ? (
                <Editor
                  tab={tab}
                  row={row}
                  db={db}
                  save={update}
                  cancel={() => {
                    edit(null)
                    refresh()
                  }}
                />
              ) : (
                <>
                  {tab === 'settings' && (
                    <button
                      onClick={() =>
                        download(
                          'portfolio-content.json',
                          JSON.stringify(db.data, null, 2),
                        )
                      }
                    >
                      Export content JSON
                    </button>
                  )}
                  {tab === 'sections' && (
                    <p>
                      Reorder homepage sections and navigation together. Hiding
                      or removing a section keeps its content in the dashboard.
                    </p>
                  )}
                  {items.map(
                    (v, i) =>
                      JSON.stringify(v)
                        .toLowerCase()
                        .includes(filter.toLowerCase()) && (
                        <div key={v.id} className="record">
                          <div>
                            <strong>{v.title}</strong>
                            <small>
                              {v.hidden ? 'Hidden' : 'Visible'} ·{' '}
                              {v.slug ||
                                v.platform ||
                                v.heading ||
                                v.role ||
                                v.status ||
                                v.metric ||
                                v.category ||
                                menus[tab]}
                            </small>
                          </div>
                          <div className="actions">
                            {tab !== 'settings' && (
                              <>
                                <button
                                  aria-label="Move up"
                                  disabled={busy || !i}
                                  onClick={() => attempt(() => move(i, i - 1))}
                                >
                                  ↑
                                </button>
                                <button
                                  aria-label="Move down"
                                  disabled={busy || i === items.length - 1}
                                  onClick={() => attempt(() => move(i, i + 1))}
                                >
                                  ↓
                                </button>
                              </>
                            )}
                            <button
                              onClick={() => {
                                edit(v)
                                notify('')
                                window.scrollTo(0, 0)
                              }}
                            >
                              Edit
                            </button>
                            {tab !== 'settings' && (
                              <button
                                className="warn"
                                disabled={busy}
                                onClick={() =>
                                  confirm('Delete ' + v.title + '?') &&
                                  attempt(() =>
                                    save(items.filter((x) => x.id !== v.id)),
                                  )
                                }
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                      ),
                  )}
                </>
              ))}
          </main>
        </div>
      )}
    </div>
  )
}

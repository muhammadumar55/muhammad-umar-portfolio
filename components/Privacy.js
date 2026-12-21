import { useState, useEffect, useRef } from 'react'
import { api } from '../lib/client'
let memory = {}
function read(key) {
  try {
    return sessionStorage.getItem(key) || memory[key]
  } catch {
    return memory[key]
  }
}
function put(k, v) {
  memory[k] = v
  try {
    sessionStorage.setItem(k, v)
  } catch {}
}
export function track(event, location) {
  if (read('choice') !== 'yes') return Promise.resolve()
  const browser =
    navigator.userAgent.match(/Edg|Firefox|OPR|Chrome|Safari/)?.[0] || 'Other'
  let source = 'Direct'
  try {
    source = new URL(document.referrer).hostname
  } catch {}
  return api('track', {
    event,
    session: read('visitor'),
    consent: true,
    path: locationPath(),
    source: source.slice(0, 150),
    device:
      innerWidth < 700 ? 'Mobile' : innerWidth < 1000 ? 'Tablet' : 'Desktop',
    browser,
    language: navigator.language,
    location,
  })
}
function locationPath() {
  return window.location.pathname
}
export default function Privacy({ geo }) {
  const [mode, set] = useState(''),
    [msg, report] = useState(''),
    [busy, wait] = useState(false)
  const dialog = useRef(),
    seen = useRef(false)
  useEffect(() => {
    if (seen.current) return
    seen.current = true
    const m =
      read('choice') ||
      (navigator.globalPrivacyControl || navigator.doNotTrack === '1'
        ? 'no'
        : 'ask')
    set(m)
    if (m === 'yes')
      track('Page view').catch(() => report('Statistics unavailable.'))
  }, [])
  async function accept(withLocation) {
    if (busy) return
    if (!read('visitor')) put('visitor', crypto.randomUUID())
    put('choice', 'yes')
    set('yes')
    wait(true)
    let point,
      notice = 'Analytics enabled for this tab.'
    if (withLocation) {
      try {
        const { coords } = await new Promise((ok, no) =>
          navigator.geolocation.getCurrentPosition(ok, no, {
            timeout: 12000,
            maximumAge: 0,
            enableHighAccuracy: true,
          }),
        )
        point = {
          lat: coords.latitude,
          lng: coords.longitude,
          accuracy: coords.accuracy,
          permission: true,
        }
        notice =
          'One location reading shared. You can delete this tab’s records below.'
      } catch {
        notice =
          'Location unavailable or declined. Only basic analytics enabled.'
      }
    }
    try {
      await track(mode === 'yes' ? 'Location shared' : 'Page view', point)
    } catch {
      notice = 'Could not confirm sharing. You can disable analytics below.'
    }
    report(notice)
    wait(false)
  }
  async function decline() {
    put('choice', 'no')
    set('no')
    if (read('visitor')) {
      try {
        await api('forget', { session: read('visitor') })
        put('visitor', '')
      } catch {
        report('Tracking stopped. Deletion failed. Please retry.')
        return
      }
    }
    report('Tracking is off.')
    dialog.current?.close()
  }
  return (
    <>
      <button
        className="privacyLink"
        onClick={() => dialog.current.showModal()}
      >
        Privacy & location
      </button>
      {mode === 'ask' && (
        <aside className="consent">
          <strong>Help improve this portfolio?</strong>
          <p>
            Optional analytics record page views, clicks, referral domain,
            browser, language and device type for 30 days. Location stays off
            unless you share it separately.
          </p>
          <div className="actions">
            <button onClick={decline}>Decline</button>
            <button onClick={() => accept(false)}>Allow analytics</button>
            <button onClick={() => dialog.current.showModal()}>Options</button>
          </div>
        </aside>
      )}
      <dialog className="privacy" ref={dialog}>
        <button className="close" onClick={() => dialog.current.close()}>
          Close
        </button>
        <h2>Privacy choices</h2>
        <p>
          Analytics are {mode === 'yes' ? 'on' : 'off'}. With your permission,
          the site owner can see this tab’s pages, interactions, timestamps,
          referrer domain, language, browser and device category under a random
          session ID.
        </p>
        <p>
          Sharing location also enables analytics and requests one location
          reading to understand where visitors come from. The owner can see
          coordinates, estimated accuracy
          {geo
            ? ' and a nearby address. Coordinates go to Geoapify for address lookup'
            : ''}
          . The browser may provide an approximate position. There is no
          background location monitoring.
        </p>
        <p>
          Analytics expire after 30 days. You can remove this tab’s activity
          before closing it. Contact form messages are stored separately for up
          to 180 days. WhatsApp opens an external chat. Your choices do not
          limit access to this site.
        </p>
        <div className="actions">
          <button disabled={busy} onClick={decline}>
            Decline & delete my data
          </button>
          {mode !== 'yes' && (
            <button disabled={busy} onClick={() => accept(false)}>
              Allow analytics only
            </button>
          )}
          <button disabled={busy} onClick={() => accept(true)}>
            Share location once
          </button>
        </div>
        <p role="status">{busy ? 'Waiting for permission or server…' : msg}</p>
      </dialog>
    </>
  )
}

export async function api(op, body = {}) {
  const r = await fetch('/api/' + op + '/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-Portfolio': '1' },
    body: JSON.stringify(body),
  })
  const json = await r
    .json()
    .catch(() => ({ error: 'Server unavailable. Try again later.' }))
  if (!r.ok || json.error)
    throw Object.assign(Error(json.error || 'Request failed'), {
      status: r.status,
    })
  return json
}
export const mediaURL = (id) => '/api/image/?id=' + id

export const fields = {
  settings: 'title role seoTitle description image icon resume accent footer',
  sections: 'key title heading description',
  hero: 'title status phrases description image button url secondary proof link',
  work: 'title category slug description body gallery links seoTitle metaDescription imageAlt',
  services:
    'title slug description body related image imageAlt seoTitle metaDescription',
  skills: 'title heading description tools url button',
  about: 'title body image milestones',
  profiles: 'title url metric description',
  reviews: 'title platform score quote job image',
  contact: 'title description email phone button',
}
export const labels = {
  settings: 'Site & SEO',
  sections: 'Navigation',
  hero: 'Hero',
  work: 'Portfolio',
  services: 'Services',
  skills: 'Skills',
  about: 'About',
  profiles: 'Platforms',
  reviews: 'Testimonials',
  contact: 'Contact',
}
export const lines = (s) =>
  String(s || '')
    .split('\n')
    .map((x) => x.trim())
    .filter(Boolean)
export const urlOk = (s) =>
  /^\/(?![\/\\])[^\s\\]*$/.test(s) || /^https:\/\/[^\s\\]+$/i.test(s)
export const required = {
  settings: ['role', 'seoTitle', 'description', 'accent'],
  sections: ['key'],
  work: ['slug', 'category', 'description'],
  services: ['slug', 'description'],
  profiles: ['url'],
  reviews: ['platform', 'quote'],
  hero: ['phrases', 'button', 'url'],
  skills: ['heading'],
  contact: ['button'],
}
export function check(data) {
  if (!data || Object.keys(data).length !== Object.keys(fields).length)
    throw Error('Invalid content')
  for (const [k, keys] of Object.entries(fields)) {
    const seen = new Set()
    if (!Array.isArray(data[k]) || data[k].length > 500)
      throw Error('Invalid list')
    if (k === 'settings' && (data[k].length !== 1 || data[k][0].hidden))
      throw Error('Site settings required')
    for (const row of data[k]) {
      if (
        !row ||
        typeof row.id !== 'string' ||
        !row.id ||
        seen.has('id:' + row.id)
      )
        throw Error('Invalid record')
      seen.add('id:' + row.id)
      for (const [key, value] of Object.entries(row)) {
        if (key === 'hidden' && typeof value === 'boolean') continue
        if (
          !['id', ...keys.split(' ')].includes(key) ||
          typeof value !== 'string' ||
          value.length > 20000
        )
          throw Error('Invalid field ' + key)
        if (
          ['image', 'icon', 'resume', 'url', 'link'].includes(key) &&
          value &&
          !urlOk(value)
        )
          throw Error('Use an HTTPS URL or a path starting with /')
        if (['gallery', 'links'].includes(key) && !lines(value).every(urlOk))
          throw Error('Invalid URL in ' + key)
      }
      for (const f of ['title', ...(required[k] || [])])
        if (!row[f]?.trim()) throw Error(k + ' needs ' + f)
      if (
        k === 'sections' &&
        ![
          'work',
          'skills',
          'about',
          'contact',
          'services',
          'profiles',
          'reviews',
        ].includes(row.key)
      )
        throw Error('Invalid section')
      for (const x of [row.slug, row.key].filter(Boolean)) {
        if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(x) || seen.has(x))
          throw Error('Use unique lowercase slugs or sections')
        seen.add(x)
      }
      if (row.phone && !/^\+?\d{7,15}$/.test(row.phone))
        throw Error('Use a phone number with country code')
      if (row.email && !/^[^\s@?]+@[^\s@?]+\.[^\s@?]+$/.test(row.email))
        throw Error('Invalid email')
      if (row.score && !/^[0-5]$/.test(row.score)) throw Error('Use 0–5 stars')
      if (row.accent && !/^#[0-9a-f]{6}$/i.test(row.accent))
        throw Error('Choose a six-digit hex color')
    }
  }
  return data
}

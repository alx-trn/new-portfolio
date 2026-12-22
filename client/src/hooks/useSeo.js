import { useEffect } from 'react'
import { jsonLdText, metaTags } from '../seo.js'
import { useServerContext } from '../ssr.js'

function selectorFor(tag, attributes) {
  if (tag === 'link') return `link[rel="${attributes.rel}"]`
  if (attributes.property) return `meta[property="${attributes.property}"]`
  return `meta[name="${attributes.name}"]`
}

const MANAGED = [
  'meta[name="description"]',
  'meta[name="robots"]',
  'link[rel="canonical"]',
  'meta[property^="og:"]',
  'meta[name^="twitter:"]',
]

function applyMeta(meta) {
  document.title = meta.title
  const wanted = new Set()
  for (const [tag, attributes] of metaTags(meta)) {
    const selector = selectorFor(tag, attributes)
    wanted.add(selector)
    let element = document.head.querySelector(selector)
    if (!element) {
      element = document.createElement(tag)
      document.head.append(element)
    }
    for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value)
  }
  for (const element of document.head.querySelectorAll(MANAGED.join(','))) {
    const tag = element.tagName.toLowerCase()
    const attributes = {
      rel: element.getAttribute('rel'),
      property: element.getAttribute('property'),
      name: element.getAttribute('name'),
    }
    if (!wanted.has(selectorFor(tag, attributes))) element.remove()
  }

  let script = document.getElementById('structured-data')
  const text = jsonLdText(meta)
  if (!text) {
    script?.remove()
    return
  }
  if (!script) {
    script = document.createElement('script')
    script.type = 'application/ld+json'
    script.id = 'structured-data'
    document.head.append(script)
  }
  script.textContent = text
}

export function useSeo(meta) {
  const server = useServerContext()
  if (server && meta) server.setMeta(meta)
  const key = meta ? JSON.stringify(meta) : ''

  useEffect(() => {
    if (key) applyMeta(JSON.parse(key))
  }, [key])
}

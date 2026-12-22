import { CONTACT_EMAIL, JOB_TITLE, SITE_NAME, TAGLINE } from './site.js'

export const SITE_TITLE = 'Portfolio'
const TITLE_SUFFIX = ` | ${SITE_TITLE}`
const TITLE_MAX = 59
const DESCRIPTION_MAX = 160
const DESCRIPTION_MIN = 140

const DEFAULT_IMAGE = {
  path: '/og-image.jpg',
  width: 1200,
  height: 630,
  alt: `Page d’accueil du portfolio d’${SITE_NAME}, ${JOB_TITLE.toLowerCase()}`,
}

function clip(text, max) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, max - 1).replace(/[\s,;:.·–-]+\S*$/, '')}…`
}

function pageTitle(main) {
  return `${clip(main, TITLE_MAX - TITLE_SUFFIX.length)}${TITLE_SUFFIX}`
}

function absolute(site, path) {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path
  return `${site}${path.startsWith('/') ? '' : '/'}${path}`
}

function personName(profile) {
  return profile?.fullName || SITE_NAME
}

function person(site, profile, extra = {}) {
  const sameAs = [profile?.githubUrl, profile?.linkedinUrl].filter(Boolean)
  return {
    '@type': 'Person',
    '@id': `${site}/#personne`,
    name: personName(profile),
    jobTitle: JOB_TITLE,
    description: TAGLINE,
    email: `mailto:${CONTACT_EMAIL}`,
    url: `${site}/`,
    ...(sameAs.length > 0 && { sameAs }),
    ...extra,
  }
}

function graph(...nodes) {
  return { '@context': 'https://schema.org', '@graph': nodes }
}

function website(site) {
  return { '@type': 'WebSite', '@id': `${site}/#site`, name: SITE_TITLE, url: `${site}/`, inLanguage: 'fr-FR' }
}

function build(site, { path, title, description, image, type = 'website', robots, status = 200, jsonLd }) {
  const picture = image?.url ? image : { ...DEFAULT_IMAGE, url: absolute(site, DEFAULT_IMAGE.path) }
  return {
    status,
    title,
    description,
    url: absolute(site, path),
    type,
    robots: robots ?? 'index, follow',
    image: picture.url,
    imageAlt: picture.alt ?? '',
    imageWidth: picture.width ?? null,
    imageHeight: picture.height ?? null,
    jsonLd: jsonLd ?? null,
  }
}

export function homeMeta(site, data) {
  const title = pageTitle(`${SITE_NAME}, développeur web full-stack`)
  return build(site, {
    path: '/',
    title,
    description:
      'Portfolio d’alex tiron, étudiant développeur web full-stack en recherche de stage d’avril à juillet 2027 : projets, compétences, CV et contact.',
    type: 'profile',
    jsonLd: graph(
      website(site),
      {
        '@type': 'ProfilePage',
        '@id': `${site}/#page`,
        url: `${site}/`,
        name: title,
        inLanguage: 'fr-FR',
        isPartOf: { '@id': `${site}/#site` },
        mainEntity: person(site, data?.profile, {
          ...(data?.skills?.length > 0 && { knowsAbout: data.skills.map((skill) => skill.name) }),
        }),
      },
    ),
  })
}

export function projectsMeta(site, data) {
  const title = pageTitle(`Projets web et applications d’${SITE_NAME}`)
  const projects = data?.projects ?? []
  return build(site, {
    path: '/projets',
    title,
    description:
      'Les projets web d’alex tiron, étudiant développeur full-stack : projets de stage, de formation et personnels, du site vitrine à l’application complète.',
    jsonLd: graph(website(site), {
      '@type': 'CollectionPage',
      url: `${site}/projets`,
      name: title,
      inLanguage: 'fr-FR',
      isPartOf: { '@id': `${site}/#site` },
      ...(projects.length > 0 && {
        mainEntity: {
          '@type': 'ItemList',
          itemListElement: projects.map((project, index) => ({
            '@type': 'ListItem',
            position: index + 1,
            url: `${site}/projets/${project.id}`,
            name: project.title,
          })),
        },
      }),
    }),
  })
}

function projectDescription(project) {
  const intro = `Projet « ${project.title} » d’${SITE_NAME}${project.category?.name ? ` (${project.category.name.toLowerCase()})` : ''}`
  const summary = String(project.description || '').replace(/\s+/g, ' ').trim()
  let text = summary ? `${intro} : ${summary}` : `${intro}.`
  const skills = (project.skills ?? []).map((skill) => skill.name)
  if (text.length < DESCRIPTION_MIN && skills.length > 0) {
    text = `${text.replace(/[.…]?$/, '.')} Technologies : ${skills.join(', ')}.`
  }
  return clip(text, DESCRIPTION_MAX)
}

function projectImage(site, project) {
  const cover = project.images?.[0]
  if (!cover?.url || !/\.(png|jpe?g)$/i.test(cover.url)) return null
  return { url: absolute(site, cover.url), alt: cover.alt || `Capture du projet ${project.title}` }
}

export function projectMeta(site, data, profile) {
  const { project } = data
  const path = `/projets/${project.id}`
  const signed = `${project.title} · ${SITE_NAME}`
  const title = pageTitle(signed.length <= TITLE_MAX - TITLE_SUFFIX.length ? signed : project.title)
  const description = projectDescription(project)
  const image = projectImage(site, project)
  const cover = project.images?.[0]?.url
  return build(site, {
    path,
    title,
    description,
    image,
    type: 'article',
    jsonLd: graph(website(site), {
      '@type': 'CreativeWork',
      '@id': `${site}${path}#projet`,
      url: `${site}${path}`,
      name: project.title,
      description: clip(project.summary || project.description, 300) || undefined,
      inLanguage: 'fr-FR',
      ...(project.date && { dateCreated: project.date }),
      ...(cover && { image: absolute(site, cover) }),
      ...(project.category?.name && { genre: project.category.name }),
      ...(project.skills?.length > 0 && { keywords: project.skills.map((skill) => skill.name).join(', ') }),
      author: { '@type': 'Person', name: personName(profile), url: `${site}/` },
      isPartOf: { '@id': `${site}/#site` },
    }),
  })
}

export function cvMeta(site) {
  return build(site, {
    path: '/cv',
    title: pageTitle(`CV d’${SITE_NAME}, étudiant développeur web`),
    description:
      'Le CV d’alex tiron, étudiant développeur web full-stack : formation, expériences et compétences, à consulter en ligne ou à télécharger au format PDF.',
  })
}

export function contactMeta(site, profile) {
  const title = pageTitle(`Contacter ${SITE_NAME} pour un stage web`)
  return build(site, {
    path: '/contact',
    title,
    description:
      'Contactez alex tiron, étudiant développeur web full-stack, pour une offre de stage d’avril à juillet 2027, un projet ou une question : réponse rapide.',
    jsonLd: graph(website(site), {
      '@type': 'ContactPage',
      url: `${site}/contact`,
      name: title,
      inLanguage: 'fr-FR',
      isPartOf: { '@id': `${site}/#site` },
      mainEntity: person(site, profile),
    }),
  })
}

export function notFoundMeta(site, path = '/') {
  return build(site, {
    path,
    status: 404,
    robots: 'noindex, follow',
    title: pageTitle('Page introuvable'),
    description:
      'Cette page n’existe pas ou a été déplacée. Retrouvez les projets, le CV et les coordonnées d’alex tiron, étudiant développeur web full-stack.',
  })
}

export function adminMeta(site) {
  return build(site, {
    path: '/admin',
    robots: 'noindex, nofollow',
    title: pageTitle('Administration'),
    description: 'Espace d’administration du portfolio.',
  })
}

export function metaTags(meta) {
  const tags = [
    ['meta', { name: 'description', content: meta.description }],
    ['meta', { name: 'robots', content: meta.robots }],
    ['link', { rel: 'canonical', href: meta.robots.startsWith('noindex') ? '' : meta.url }],
    ['meta', { property: 'og:type', content: meta.type }],
    ['meta', { property: 'og:site_name', content: SITE_TITLE }],
    ['meta', { property: 'og:locale', content: 'fr_FR' }],
    ['meta', { property: 'og:title', content: meta.title }],
    ['meta', { property: 'og:description', content: meta.description }],
    ['meta', { property: 'og:url', content: meta.url }],
    ['meta', { property: 'og:image', content: meta.image }],
    ['meta', { property: 'og:image:alt', content: meta.imageAlt }],
    ['meta', { property: 'og:image:width', content: meta.imageWidth ? String(meta.imageWidth) : '' }],
    ['meta', { property: 'og:image:height', content: meta.imageHeight ? String(meta.imageHeight) : '' }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
    ['meta', { name: 'twitter:title', content: meta.title }],
    ['meta', { name: 'twitter:description', content: meta.description }],
    ['meta', { name: 'twitter:image', content: meta.image }],
    ['meta', { name: 'twitter:image:alt', content: meta.imageAlt }],
  ]
  return tags.filter(([, attributes]) => (attributes.content ?? attributes.href) !== '')
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)
}

export function jsonLdText(meta) {
  return meta.jsonLd ? JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c') : ''
}

export function headHtml(meta) {
  const lines = [`<title>${escapeHtml(meta.title)}</title>`]
  for (const [tag, attributes] of metaTags(meta)) {
    const attrs = Object.entries(attributes)
      .map(([key, value]) => `${key}="${escapeHtml(value)}"`)
      .join(' ')
    lines.push(`<${tag} ${attrs} />`)
  }
  if (meta.jsonLd) lines.push(`<script type="application/ld+json" id="structured-data">${jsonLdText(meta)}</script>`)
  return lines.join('\n    ')
}

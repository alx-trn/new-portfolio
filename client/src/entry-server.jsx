import { renderToString } from 'react-dom/server'
import { StaticRouter } from 'react-router'
import App from './App.jsx'
import { ServerContext } from './ssr.js'

export { adminMeta, headHtml, notFoundMeta } from './seo.js'

export function render(url, { data, siteUrl }) {
  let meta = null
  const context = {
    data,
    siteUrl,
    setMeta: (value) => {
      meta = value
    },
  }
  const html = renderToString(
    <ServerContext value={context}>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </ServerContext>,
  )
  return { html, meta }
}

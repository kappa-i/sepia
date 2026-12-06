// /sitemap.xml : toutes les pages publiques (pré-généré, voir server/utils/agents.ts)
export default defineEventHandler(async (event) => {
  const pages = await pagesDuSite()
  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  const urls = pages.map((p) => `  <url><loc>${urlPage(p.chemin)}</loc><lastmod>${p.lastmod}</lastmod></url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`
})

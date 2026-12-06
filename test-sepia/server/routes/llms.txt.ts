// /llms.txt (https://llmstxt.org) : le site résumé pour les modèles de langage, avec ses pages clés
export default defineEventHandler(async (event) => {
  const pages = await pagesDuSite()
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  const lien = (p: { chemin: string; titre: string; resume: string }) => `- [${p.titre}](${urlPage(p.chemin)}): ${p.resume}`
  const principales = pages.filter((p) => !p.chemin.startsWith('/projets/'))
  const fiches = pages.filter((p) => p.chemin.startsWith('/projets/'))
  return `# Sepia

> ${accroche} à ${ville || 'Lausanne'} (Suisse) : sites vitrines, boutiques en ligne, identités visuelles, photo et vidéo sur mesure pour indépendants, PME et startups de Suisse romande. Site en français.

Contact : ${email}. Le studio ne publie pas de tarifs : chaque projet est chiffré sur devis après un premier échange.
Une version Markdown de l'accueil est disponible : ${siteUrl}/index.md

## Pages

${principales.map(lien).join('\n')}

## Services

${listeServices.map((s) => `- [${s.nom}](${siteUrl}/services/#${s.id}): ${s.texte}`).join('\n')}

## Projets

${fiches.map(lien).join('\n')}

## Questions fréquentes

${faq.map((f) => `- ${f.q} ${f.r}`).join('\n')}

## Optional

- [Serveur MCP](${siteUrl}/.well-known/mcp/server-card.json): outils en lecture seule (projets, services, contact).
- [Sitemap](${siteUrl}/sitemap.xml)
${reseauxReels().map((r) => `- [${r.nom}](${r.url})`).join('\n')}
`.replace(/\n{3,}/g, '\n\n')
})

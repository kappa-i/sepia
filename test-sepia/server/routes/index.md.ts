// /index.md : l'accueil en Markdown, servi à la place du HTML quand un agent demande
// « Accept: text/markdown » (voir public/.htaccess). Bien moins de jetons que le HTML.
export default defineEventHandler(async (event) => {
  const projets = await chargerProjets()
  setHeader(event, 'content-type', 'text/markdown; charset=utf-8')
  const avis = projets.filter((p) => p.temoignage).slice(0, 3)
  return `---
title: Sepia - Agence web & design à ${ville || 'Lausanne'}
url: ${siteUrl}/
lang: fr-CH
---

# Agence web & design à ${ville || 'Lausanne'}

Sepia crée des sites vitrines, des boutiques en ligne et des identités visuelles sur mesure pour les indépendants, les PME et les startups.

Un seul studio, de la première esquisse à la mise en ligne : on écoute votre activité, on conçoit une image qui vous ressemble et un site rapide, clair et bien référencé, que vous pouvez faire vivre vous-même.

- [Parler de votre projet](${urlPage('/contact')}) · ${email}
- [Tous les projets (${projets.length})](${urlPage('/projets')})

## Expertises

${listeServices
  .map((s) => `### ${s.nom}\n\n${s.texte}\n\nInclus : ${s.inclus.join(', ')}. [En savoir plus](${siteUrl}/services/#${s.id})`)
  .join('\n\n')}

## Projets

${projets
  .map((p) => `- [${p.titre}](${urlPage(`/projets/${p.slug}`)}) (${[p.tags.join(', '), p.annee].filter(Boolean).join(' — ')}) : ${p.description}`)
  .join('\n')}
${
  avis.length
    ? `\n## Ils nous ont fait confiance\n\n${avis
        .map((p) => `> ${p.temoignage!.citation}\n>\n> — ${[p.temoignage!.auteur, p.temoignage!.role].filter(Boolean).join(', ')} (${p.titre})`)
        .join('\n\n')}\n`
    : ''
}
## Questions fréquentes

${faq.map((f) => `### ${f.q}\n\n${f.r}`).join('\n\n')}

## Un projet en tête ?

Écrivez-nous : ${email} · [Contact](${urlPage('/contact')}) · [Mentions légales](${urlPage('/mentions-legales')})
`
})

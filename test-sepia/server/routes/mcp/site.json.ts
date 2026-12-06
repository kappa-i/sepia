// /mcp/site.json : les données que lit le serveur MCP (public/mcp/index.php), pré-générées
// à chaque `npm run generate` pour rester à jour avec les fiches projet
export default defineEventHandler(async () => {
  const projets = await chargerProjets()
  return {
    nom: 'Sepia',
    accroche,
    ville,
    url: `${siteUrl}/`,
    email,
    reseaux: reseauxReels(),
    pages: (await pagesDuSite()).map((p) => ({ titre: p.titre, url: urlPage(p.chemin), resume: p.resume })),
    services: listeServices.map((s) => ({
      id: s.id,
      nom: s.nom,
      texte: s.texte,
      inclus: s.inclus,
      recit: s.recit,
      url: `${siteUrl}/services/#${s.id}`,
    })),
    projets: projets.map(({ ordre: _, ...p }) => ({ ...p, url: urlPage(`/projets/${p.slug}`) })),
    faq,
  }
})

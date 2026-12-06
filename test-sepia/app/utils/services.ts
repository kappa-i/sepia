/**
 * Les services du studio, partagés entre l'accueil (section Expertises) et la page Services.
 * `id` sert d'ancre sur la page Services : /services#sites-vitrines, etc.
 * Chaque service est illustré par un projet qui le pratique (voir `illustrer`).
 *
 * TODO : relire et ajuster les textes (contenu provisoire, à valider)
 */
import { projets, projetsAccueil, type Projet } from './projets'

// La liste elle-même (textes, pastilles) est dans shared/utils/services-liste.ts : le serveur
// la lit aussi pour les fichiers destinés aux agents (llms.txt, index.md…)

/**
 * Un projet qui porte ce savoir-faire, pris si possible parmi ceux qui n'illustrent pas déjà
 * un autre service (accueil d'abord, puis tous), et un de ses visuels.
 * Aucun projet ne le porte encore (ex. Photo & vidéo) : `projet` est vide et on prend
 * simplement une image d'un projet pas encore utilisé, sans la présenter comme un exemple.
 */
function illustrer(services: Service[]) {
  const pris = new Set<string>()
  const tous = [...projetsAccueil, ...projets]
  const visuel = (p: Projet) => p.visuels?.find((v) => v.src)?.src ?? p.image
  const avecProjet = services.map((s) => {
    const noms = s.tags.map((t) => t.toLowerCase())
    const candidats = tous.filter((p) => p.tags.some((t) => noms.includes(t.toLowerCase())))
    const projet = candidats.find((x) => !pris.has(x.slug)) ?? candidats[0]
    if (projet) pris.add(projet.slug)
    return { s, projet }
  })
  return avecProjet.map(({ s, projet }) => {
    if (projet) return { ...s, projet: projet as Projet | undefined, image: s.image ?? visuel(projet) }
    const autre = tous.find((x) => !pris.has(x.slug)) ?? tous[0]!
    pris.add(autre.slug)
    return { ...s, projet: undefined as Projet | undefined, image: s.image ?? visuel(autre) }
  })
}

export const services = illustrer(listeServices)

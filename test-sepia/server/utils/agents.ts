/**
 * Contenu du site pour les agents (IA, moteurs) : sitemap, llms.txt, version Markdown de
 * l'accueil, données du serveur MCP. Ces routes sont pré-générées en fichiers statiques par
 * `npm run generate` (voir nitro.prerender dans nuxt.config.ts) : rien ne tourne en ligne.
 *
 * Les fiches projet sont relues ici depuis app/projets/ (« server asset » projets, voir
 * nuxt.config.ts) : le chargeur du site (app/utils/projets.ts) passe par Vite, que le serveur
 * n'a pas. On n'en garde que les champs texte utiles aux agents.
 */

export interface ProjetTexte {
  slug: string
  ordre: number
  titre: string
  tags: string[]
  annee: string
  description: string
  lien?: string
  client?: string
  secteur?: string
  role?: string[]
  defi?: string
  reponse?: string
  temoignage?: { citation: string; auteur: string; role?: string }
}

const texte = (v: unknown) => (typeof v === 'string' && v.trim() ? v.trim() : undefined)
const liste = (v: unknown) => (Array.isArray(v) ? v.map(texte).filter((x): x is string => !!x) : [])
/** Comme pour le site : une adresse sans protocole devient https://… ; « # » (pas encore en ligne) est ignoré */
const lienExterne = (v: unknown) => {
  const l = texte(v)
  if (!l || l.startsWith('#')) return undefined
  return /^[a-z][a-z0-9+.-]*:/i.test(l) ? l : `https://${l.replace(/^\/+/, '')}`
}

export async function chargerProjets(): Promise<ProjetTexte[]> {
  const stock = useStorage('assets:projets')
  const cles = (await stock.getKeys()).filter((k) => k.endsWith('.json') && !k.startsWith('_'))
  const projets: ProjetTexte[] = []
  for (const cle of cles) {
    const brut = await stock.getItem<Record<string, unknown>>(cle)
    const f = (typeof brut === 'string' ? JSON.parse(brut) : brut) ?? {}
    const titre = texte(f.titre)
    const description = texte(f.description)
    if (!titre || !description) continue
    const fiche = (f.fiche ?? {}) as Record<string, unknown>
    const recit = (f.recit ?? {}) as Record<string, unknown>
    const tem = (f.temoignage ?? {}) as Record<string, unknown>
    const citation = texte(tem.citation)
    const auteur = texte(tem.auteur)
    projets.push({
      slug: cle.replace(/\.json$/, ''),
      ordre: typeof f.ordre === 'number' ? f.ordre : Number.MAX_SAFE_INTEGER,
      titre,
      description,
      tags: liste(f.tags),
      annee: texte(f.annee) ?? '',
      lien: lienExterne(f.lien),
      client: texte(fiche.client),
      secteur: texte(fiche.secteur),
      role: liste(fiche.role),
      defi: texte(recit.defi) && texte(recit.reponse) ? texte(recit.defi) : undefined,
      reponse: texte(recit.defi) && texte(recit.reponse) ? texte(recit.reponse) : undefined,
      temoignage: citation && auteur ? { citation, auteur, role: texte(tem.role) } : undefined,
    })
  }
  return projets.sort((a, b) => a.ordre - b.ordre || a.slug.localeCompare(b.slug))
}

/** Adresse publique d'une page (avec « / » final, comme le sert l'hébergeur) */
export const urlPage = (chemin: string) => `${siteUrl}${chemin === '/' ? '/' : `${chemin.replace(/\/$/, '')}/`}`

/** Pages du site à lire, dans l'ordre (sitemap, llms.txt) */
export async function pagesDuSite() {
  const projets = await chargerProjets()
  return [
    { chemin: '/', titre: 'Accueil', resume: 'Présentation du studio, expertises, témoignages et questions fréquentes.' },
    { chemin: '/projets', titre: 'Projets', resume: `Les ${projets.length} réalisations du studio, filtrables par savoir-faire.` },
    { chemin: '/services', titre: 'Services', resume: 'Sites vitrines, e-commerce, identité visuelle, photo & vidéo, en détail.' },
    { chemin: '/contact', titre: 'Contact', resume: 'Écrire au studio pour parler d’un projet.' },
    { chemin: '/mentions-legales', titre: 'Mentions légales', resume: 'Éditeur, hébergement, propriété intellectuelle, protection des données.' },
    ...projets.map((p) => ({ chemin: `/projets/${p.slug}`, titre: `Projet : ${p.titre}`, resume: p.description })),
  ]
}

/** Contact et réseaux réels (les « # » encore à remplir sont écartés) */
export const reseauxReels = () => reseaux.filter((r) => /^https?:\/\//.test(r.url))

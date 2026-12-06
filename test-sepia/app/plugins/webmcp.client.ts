/**
 * WebMCP : outils offerts aux agents qui pilotent un navigateur (navigator.modelContext,
 * https://github.com/webmachinelearning/webmcp). Rien ne se passe dans un navigateur qui ne
 * le connaît pas. Les outils lisent les mêmes données que les pages (projets, services, FAQ)
 * et peuvent ouvrir une page du site ; aucun n'envoie quoi que ce soit.
 */

interface OutilWebMcp {
  name: string
  description: string
  inputSchema: Record<string, unknown>
  annotations?: { readOnlyHint?: boolean }
  execute: (entree: Record<string, unknown>) => Promise<{ content: { type: 'text'; text: string }[] }>
}
interface ModelContext {
  registerTool?: (outil: OutilWebMcp) => unknown
  provideContext?: (ctx: { tools: OutilWebMcp[] }) => unknown
}

import type { Projet } from '~/utils/projets'

const reponse = (v: unknown) => ({ content: [{ type: 'text' as const, text: typeof v === 'string' ? v : JSON.stringify(v, null, 2) }] })

export default defineNuxtPlugin(() => {
  const mc = (navigator as Navigator & { modelContext?: ModelContext }).modelContext
  if (!mc) return
  const router = useRouter()
  const url = (chemin: string) => `${siteUrl}${chemin === '/' ? '/' : `${chemin}/`}`
  const resume = (p: Projet) => ({ slug: p.slug, titre: p.titre, tags: p.tags, annee: p.annee, description: p.description, url: url(`/projets/${p.slug}`) })
  const pages: Record<string, string> = { accueil: '/', projets: '/projets', services: '/services', contact: '/contact', 'mentions-legales': '/mentions-legales' }

  const outils: OutilWebMcp[] = [
    {
      name: 'list_projects',
      description:
        'Liste les réalisations du studio Sepia (titre, savoir-faire, année, résumé). Filtre facultatif par savoir-faire, ex. « Identité », « Site vitrine ».',
      inputSchema: {
        type: 'object',
        properties: { tag: { type: 'string', enum: savoirFaire, description: 'Savoir-faire à filtrer' } },
      },
      annotations: { readOnlyHint: true },
      async execute({ tag }) {
        const t = typeof tag === 'string' ? tag.toLowerCase() : ''
        return reponse(projets.filter((p) => !t || p.tags.some((x) => x.toLowerCase() === t)).map(resume))
      },
    },
    {
      name: 'get_project',
      description: 'Fiche complète d’un projet : client, secteur, rôle du studio, défi, réponse, témoignage, lien du site réalisé.',
      inputSchema: {
        type: 'object',
        properties: { slug: { type: 'string', enum: projets.map((p) => p.slug), description: 'Identifiant du projet' } },
        required: ['slug'],
      },
      annotations: { readOnlyHint: true },
      async execute({ slug }) {
        const p = projets.find((x) => x.slug === slug)
        if (!p) return reponse(`Projet « ${String(slug)} » introuvable.`)
        return reponse({ ...resume(p), fiche: p.fiche, recit: p.recit, temoignage: p.temoignage, lien: p.lien })
      },
    },
    {
      name: 'list_services',
      description: 'Services du studio (sites vitrines, e-commerce, identité visuelle, photo & vidéo) et ce qu’ils comprennent.',
      inputSchema: { type: 'object', properties: {} },
      annotations: { readOnlyHint: true },
      async execute() {
        return reponse(listeServices.map((s) => ({ id: s.id, nom: s.nom, texte: s.texte, inclus: s.inclus, url: `${url('/services')}#${s.id}` })))
      },
    },
    {
      name: 'get_faq',
      description: 'Questions fréquentes : tarifs (sur devis), délais, mises à jour du site, référencement, zone d’activité.',
      inputSchema: { type: 'object', properties: {} },
      annotations: { readOnlyHint: true },
      async execute() {
        return reponse(faq.map((f) => ({ question: f.q, reponse: f.r })))
      },
    },
    {
      name: 'get_contact',
      description: 'Coordonnées du studio : e-mail, ville, page de contact. Le studio travaille sur devis : pour un projet, lui écrire.',
      inputSchema: { type: 'object', properties: {} },
      annotations: { readOnlyHint: true },
      async execute() {
        return reponse({ nom: 'Sepia', email, ville, page_contact: url('/contact'), reseaux: reseaux.filter((r) => /^https?:/.test(r.url)) })
      },
    },
    {
      name: 'open_page',
      description: 'Ouvre une page du site dans cet onglet : une page principale, ou la page d’un projet (avec `projet`).',
      inputSchema: {
        type: 'object',
        properties: {
          page: { type: 'string', enum: Object.keys(pages), description: 'Page principale à ouvrir' },
          projet: { type: 'string', enum: projets.map((p) => p.slug), description: 'Ou : identifiant du projet à ouvrir' },
        },
      },
      async execute({ page, projet }) {
        const chemin =
          typeof projet === 'string' && projets.some((p) => p.slug === projet)
            ? `/projets/${projet}`
            : pages[typeof page === 'string' ? page : 'accueil']
        if (!chemin) return reponse('Page inconnue.')
        await router.push(chemin)
        return reponse(`Page ouverte : ${url(chemin)}`)
      },
    },
  ]

  try {
    if (mc.registerTool) for (const o of outils) mc.registerTool(o)
    else mc.provideContext?.({ tools: outils })
  } catch (e) {
    console.warn('WebMCP : outils non enregistrés', e)
  }
})

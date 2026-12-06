import type { RouterConfig } from '@nuxt/schema'

/**
 * Défilement entre les pages.
 * Les ancres (/services#e-commerce) ne sautent pas : la page arrive en haut, puis descend
 * en douceur jusqu'à la section (voir useDefilement, appelé par la page concernée).
 */
export default <RouterConfig>{
  scrollBehavior(to, from, saved) {
    // Même page : rien ici (une ancre est gérée par la page elle-même, en douceur)
    if (to.path === from.path) return false
    const nuxtApp = useNuxtApp()
    // Autre page : on attend qu'elle soit affichée (transition comprise)
    return new Promise((resolve) => {
      nuxtApp.hooks.hookOnce('page:finish', () => resolve(saved ?? { top: 0 }))
    })
  },
}

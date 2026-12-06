// https://nuxt.com/docs/api/configuration/nuxt-config
import { fileURLToPath } from 'node:url'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/css/main.css'],

  nitro: {
    // Fiches projet lisibles par le serveur (fichiers pour les agents, voir server/utils/agents.ts)
    serverAssets: [{ baseName: 'projets', dir: fileURLToPath(new URL('./app/projets', import.meta.url)) }],
    // Fichiers pour les agents (IA, moteurs), écrits en statique par `npm run generate`
    prerender: {
      routes: ['/sitemap.xml', '/llms.txt', '/index.md', '/mcp/site.json'],
    },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'fr' },
    },
  },

  modules: ['@nuxt/image', '@nuxt/fonts'],
  // Polices téléchargées à la génération et servies par le site lui-même (plus de requête vers
  // Fontshare ni Google, polices de secours aux mêmes dimensions : le texte ne saute plus)
  fonts: {
    families: [
      { name: 'Chillax', provider: 'fontshare', weights: ['200 700'] },
      { name: 'Instrument Serif', provider: 'google', weights: [400], styles: ['normal', 'italic'] },
    ],
  },
  // Images recompressées en WebP aux tailles utiles, générées en statique (voir composables/useMedia.ts)
  image: {
    quality: 72,
    // Paliers de largeur des `sizes` (ceux de Tailwind, plus les écrans 1920 px)
    screens: { sm: 640, md: 768, lg: 1024, xl: 1280, '2xl': 1536, fhd: 1920 },
  },
})
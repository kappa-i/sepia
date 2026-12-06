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
      link: [
        // Chillax (variable, graisses 200 → 700) depuis Fontshare
        { rel: 'preconnect', href: 'https://api.fontshare.com' },
        { rel: 'preconnect', href: 'https://cdn.fontshare.com', crossorigin: '' },
        { rel: 'stylesheet', href: 'https://api.fontshare.com/v2/css?f[]=chillax@1&display=swap' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&display=swap',
        },
      ],
    },
  },
})

<script setup lang="ts">
import type { Ecran } from '~/utils/projets'

// Accueil : l'écran télé en plein écran (les projets en vedette), puis une page d'agence riche
// en images et pensée pour le référencement : présentation (titre H1 visible), expertises, témoignages,
// questions fréquentes, puis le footer « Un projet en tête ? ».
// Header superposé : clair sur l'écran (data-header-clair), en « difference » ensuite.
definePageMeta({ accueil: true, overlayHeader: true })

const description =
  'Agence de design & web à Lausanne : création de sites vitrines, de boutiques en ligne, d’identités visuelles, shootings photo et vidéos sur mesure pour indépendants, PME et startups.'
useSeoMeta({
  title: 'Sepia - Agence web & design à Lausanne : sites vitrines, e-commerce, identité visuelle',
  description,
  ogTitle: 'Sepia - Agence de design & web à Lausanne',
  ogDescription: description,
})

const { $gsap } = useNuxtApp()
const { reduit } = useLeger()
const NuxtLink = resolveComponent('NuxtLink')
const root = ref<HTMLElement>()

// Dernier écran : pas encore d'image, juste la neige d'une télé qui attend son programme
const ecrans: Ecran[] = [
  ...projetsAccueil,
  {
    slug: 'votre-projet',
    titre: 'Votre projet',
    accroche: 'Prochainement sur cet écran — parlons-en',
    teinte: '#8f9bab',
    neige: true,
    vers: '/contact',
  },
]

// TODO : relire tous les textes de la page (contenu provisoire, à valider)

// ——— Expertises : les services (utils/services.ts, textes dans shared/utils/services-liste.ts), chacun illustré par un projet ———
const expertises = services

// ——— Témoignages : ceux des fiches projet (CMS) ———
const avis = projets.filter((p) => p.temoignage).slice(0, 3)

// ——— Questions fréquentes : shared/utils/faq.ts (affichées, décrites pour Google, reprises dans llms.txt) ———

// Données structurées : le site, la page, l'agence (organisation et service professionnel local,
// avec ses services, voir shared/utils/schema.ts), les projets et la FAQ
useHead({
  // Version Markdown de la page, pour les agents (voir server/routes/index.md.ts)
  link: [{ rel: 'alternate', type: 'text/markdown', href: '/index.md', title: 'Accueil en Markdown' }],
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'WebSite',
            '@id': idSite,
            url: `${siteUrl}/`,
            name: 'Sepia',
            description,
            inLanguage: 'fr-CH',
            publisher: { '@id': idOrganisation },
          },
          {
            '@type': 'WebPage',
            '@id': `${siteUrl}/#page`,
            url: `${siteUrl}/`,
            name: 'Sepia - Agence web & design à Lausanne',
            description,
            inLanguage: 'fr-CH',
            isPartOf: { '@id': idSite },
            about: { '@id': idOrganisation },
            primaryImageOfPage: { '@type': 'ImageObject', url: `${siteUrl}${projetsAccueil[0]!.image}` },
          },
          organisationLd(description),
          {
            '@type': 'ItemList',
            name: 'Projets',
            itemListElement: projets.map((p, k) => ({
              '@type': 'ListItem',
              position: k + 1,
              item: {
                '@type': 'CreativeWork',
                name: p.titre,
                url: `${siteUrl}/projets/${p.slug}/`,
                description: p.description,
                image: `${siteUrl}${p.image}`,
                dateCreated: p.date ?? p.annee,
                keywords: p.tags.join(', '),
                creator: { '@id': idOrganisation },
              },
            })),
          },
          {
            '@type': 'FAQPage',
            '@id': `${siteUrl}/#faq`,
            mainEntity: faq.map((f) => ({
              '@type': 'Question',
              name: f.q,
              acceptedAnswer: { '@type': 'Answer', text: f.r },
            })),
          },
        ],
      }),
    },
  ],
})

const numero = (i: number) => String(i + 1).padStart(2, '0')

// Arrivée par « À propos » (/#a-propos, lien du footer) : la page arrive en haut, puis
// descend en douceur jusqu'à la présentation (comme les ancres de la page Services)
const route = useRoute()
const nuxtApp = useNuxtApp()
const { defilerVers } = useDefilement()
onMounted(() => {
  if (route.hash !== '#a-propos') return
  let fait = false
  const aller = () => {
    if (fait) return
    fait = true
    defilerVers('a-propos')
  }
  nuxtApp.hooks.hookOnce('page:finish', aller)
  // Premier chargement : la page peut déjà être affichée
  setTimeout(aller, 1200)
})

let ctx: ReturnType<typeof $gsap.context> | undefined
onMounted(() => {
  if (reduit() || !root.value) return

  ctx = $gsap.context(() => {
    // Textes et blocs qui montent en arrivant à l'écran
    $gsap.utils.toArray<HTMLElement>('.monte').forEach((el) =>
      $gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } }),
    )
    // Grands titres : chaque ligne monte derrière son masque
    $gsap.utils.toArray<HTMLElement>('.masque > span').forEach((el) =>
      $gsap.from(el, { yPercent: 110, duration: 1.1, ease: 'power4.out', scrollTrigger: { trigger: el, start: 'top 90%' } }),
    )
    // Visuels : ils se dévoilent de bas en haut, l'image dézoome dans son cadre
    $gsap.utils.toArray<HTMLElement>('.visuel').forEach((el) => {
      const media = el.querySelector('img, video')
      const tl = $gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%' } })
      tl.from(el, { clipPath: 'inset(100% 0 0 0)', duration: 1.2, ease: 'expo.out' })
      if (media) tl.from(media, { scale: 1.25, duration: 1.6, ease: 'expo.out' }, 0)
    })
  }, root.value)
})
onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <div ref="root" class="accueil">
    <section class="hero" aria-label="Projets à l'écran" data-header-clair>
      <ProjectScreen :items="ecrans" :interval="5" />
    </section>
    <!-- La page se pose sur la pièce de la télé comme une feuille (coins du haut arrondis) -->
    <div class="feuille">

    <!-- ——— Présentation : le titre de la page, visible ——— -->
    <section id="a-propos" class="presentation grid">
      <h1 class="titre-h1">
        <span class="masque"><span>Agence web &amp; design</span></span>
        <span class="masque"><span><span class="serif">à {{ ville || 'Lausanne' }}</span></span></span>
      </h1>
      <div class="presentation-texte">
        <p class="chapo monte">
          Sepia crée des sites vitrines, des boutiques en ligne et des identités visuelles sur mesure pour les
          indépendants, les PME et les startups.
        </p>
        <p class="monte">
          Un seul studio, de la première esquisse à la mise en ligne : on écoute votre activité, on conçoit une image
          qui vous ressemble et un site rapide, clair et bien référencé, que vous pouvez faire vivre vous-même.
        </p>
        <div class="liens monte">
          <NuxtLink to="/contact" class="pilule">
            <span>Parler de votre projet</span><span class="fleche" aria-hidden="true">→</span>
          </NuxtLink>
          <NuxtLink to="/projets" class="lien">
            <span class="link">Tous les projets</span><sup class="compte">{{ projets.length }}</sup> <span aria-hidden="true">→</span>
          </NuxtLink>
        </div>
      </div>
      <!-- Un visuel de projet, à côté du texte -->
      <NuxtLink :to="`/projets/${projetsAccueil[0]!.slug}`" class="presentation-image visuel" :aria-label="projetsAccueil[0]!.titre">
        <NuxtImg :src="projetsAccueil[0]!.image" format="webp" sizes="sm:100vw md:50vw lg:50vw xl:50vw fhd:50vw" :alt="`${projetsAccueil[0]!.titre} — ${projetsAccueil[0]!.tags.join(', ')}`" loading="lazy" />
      </NuxtLink>
    </section>

    <!-- ——— Expertises : une image, un texte, en alternance ——— -->
    <section class="bloc" aria-labelledby="titre-expertises">
      <div class="tete grid">
        <h2 id="titre-expertises" class="titre-h2">
          <span class="masque"><span>Expertises</span></span>
        </h2>
        <div class="tete-note monte">
          <NuxtLink to="/services" class="lien"><span class="link">Tous nos services</span> <span aria-hidden="true">→</span></NuxtLink>
        </div>
      </div>
      <ol class="expertises">
        <li v-for="(e, i) in expertises" :key="e.nom" class="expertise grid" :class="{ inverse: i % 2 }">
          <!-- Lien vers le projet d'exemple, s'il y en a un (sinon simple image) -->
          <component
            :is="e.projet ? NuxtLink : 'div'"
            :to="e.projet ? `/projets/${e.projet.slug}` : undefined"
            class="expertise-image visuel"
            :aria-label="e.projet ? `Exemple : ${e.projet.titre}` : undefined"
          >
            <NuxtImg :src="e.image" format="webp" sizes="sm:100vw md:50vw lg:50vw xl:50vw fhd:50vw" :alt="e.projet ? `${e.nom} — projet ${e.projet.titre}` : e.nom" loading="lazy" />
            <span v-if="e.projet" class="label expertise-legende">Exemple · {{ e.projet.titre }}</span>
          </component>
          <div class="expertise-texte">
            <span class="label num monte">{{ numero(i) }}</span>
            <h3 class="expertise-nom monte">{{ e.nom }}</h3>
            <p class="monte">{{ e.texte }}</p>
            <ul class="inclus monte">
              <li v-for="x in e.inclus" :key="x" class="label">{{ x }}</li>
            </ul>
            <NuxtLink :to="`/services#${e.id}`" class="lien monte" :aria-label="`En savoir plus : ${e.nom}`">
              <span class="link">En savoir plus</span> <span aria-hidden="true">→</span>
            </NuxtLink>
          </div>
        </li>
      </ol>
    </section>

    <!-- ——— Témoignages ——— -->
    <section v-if="avis.length" class="bloc" aria-labelledby="titre-avis">
      <div class="tete grid">
        <h2 id="titre-avis" class="titre-h2">
          <span class="masque"><span>Ils nous font <span class="serif">confiance</span></span></span>
        </h2>
      </div>
      <ul class="avis grid">
        <li v-for="p in avis" :key="p.slug" class="avis-carte monte">
          <blockquote class="avis-citation">
            <p>« {{ p.temoignage!.citation }} »</p>
          </blockquote>
          <NuxtLink :to="`/projets/${p.slug}`" class="avis-auteur">
            <NuxtImg :src="p.image" format="webp" sizes="96px" :alt="p.titre" class="avis-vignette" loading="lazy" />
            <span>
              <span class="avis-nom">{{ p.temoignage!.auteur }}</span>
              <span class="label avis-role">{{ p.temoignage!.role ?? p.titre }}</span>
            </span>
          </NuxtLink>
        </li>
      </ul>
    </section>

    <!-- ——— Questions fréquentes ——— -->
    <section class="bloc faq grid" aria-labelledby="titre-faq">
      <h2 id="titre-faq" class="titre-h2 faq-titre">
        <span class="masque"><span>Questions</span></span>
        <span class="masque"><span><span class="serif">fréquentes</span></span></span>
      </h2>
      <div class="faq-liste">
        <details v-for="f in faq" :key="f.q" class="question monte">
          <summary>
            <h3 class="question-titre">{{ f.q }}</h3>
            <span class="question-signe" aria-hidden="true" />
          </summary>
          <p class="reponse">{{ f.r }}</p>
        </details>
      </div>
    </section>
    </div>
  </div>
</template>

<style scoped>
/* Textes secondaires bien plus foncés que le --muted du site (contraste ~9,5:1 sur le fond
   clair), et un peu plus épais : Chillax est fine en petit corps */
.accueil {
  --muted: #463f37;
  --line: rgba(17, 17, 17, 0.16);
}
.presentation-texte p,
.expertise-texte p,
.tete-note,
.reponse,
.avis-role,
.num {
  font-weight: 450;
}
.hero {
  position: relative;
  /* Plan à part : l'écran et son reflet restent sous la feuille qui chevauche le bas */
  z-index: 0;
  height: 100svh;
  /* Le reflet de l'écran ne déborde pas sur la suite */
  overflow: hidden;
}
/* Ouverture d'un projet (l'écran passe en plein écran, en position fixe) : par-dessus la feuille */
.hero:has(.stage[style*='fixed']) {
  z-index: 2;
}
ol,
ul {
  margin: 0;
  padding-block: 0;
  list-style: none;
}
ol:not(.grid),
ul:not(.grid) {
  padding-inline: 0;
}
p {
  margin: 0;
}
.num {
  color: var(--muted);
}

/* ——— Éléments communs ——— */
.masque {
  display: block;
  overflow: hidden;
  /* Assez de place pour les jambages (g, q, p), sans changer l'interlignage */
  padding-bottom: 0.18em;
  margin-bottom: -0.18em;
}
.masque > span {
  display: inline-block;
}
.titre-h2 {
  margin: 0;
  font-size: clamp(48px, 7.2vw, 140px);
  font-weight: 500;
  line-height: 0.92;
  letter-spacing: -0.055em;
}
.bloc {
  margin-top: 36vh;
}
.tete {
  align-items: end;
  margin-bottom: 11vh;
}
.tete .titre-h2 {
  grid-column: 1 / span 8;
}
.tete-note {
  grid-column: 9 / -1;
  justify-self: end;
  display: grid;
  justify-items: end;
  gap: 1.2em;
  text-align: right;
  max-width: 24em;
  color: var(--muted);
}
.tete-note .lien {
  color: var(--fg);
}
.expertise-texte .lien {
  margin-top: 0.4em;
  color: var(--fg);
}
.lien {
  font-weight: 500;
  white-space: nowrap;
}
.compte {
  margin-left: 0.15em;
  font-size: 0.6em;
  vertical-align: super;
  opacity: 0.55;
}
.pilule {
  display: inline-flex;
  align-items: baseline;
  gap: 0.6em;
  padding: 0.85em 1.5em;
  border-radius: 999px;
  background: var(--fg);
  color: var(--bg);
  font-weight: 500;
  white-space: nowrap;
  transition: background 0.4s var(--ease);
}
.pilule:hover,
.pilule:focus-visible {
  background: var(--accent);
}
.fleche {
  display: inline-block;
  transition: transform 0.4s var(--ease);
}
.pilule:hover .fleche {
  transform: translateX(0.3em);
}
/* Cadre d'image : le média le remplit */
.visuel {
  position: relative;
  display: block;
  overflow: hidden;
  background: var(--fond-accueil);
}
.visuel img,
.visuel video {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Feuille posée sur le bas de la pièce : elle la chevauche de la hauteur de ses coins
   (--rayon-feuille, défini par le layout, qui remonte d'autant la ligne du bas de l'écran) */
.feuille {
  position: relative;
  z-index: 1;
  margin-top: calc(-1 * var(--rayon-feuille));
  border-radius: var(--rayon-feuille) var(--rayon-feuille) 0 0;
  /* Coins en squircle (arrondi continu) quand le navigateur le permet, comme les pages projet */
  corner-shape: squircle;
  background: var(--bg);
}
.presentation {
  padding-top: 20vh;
  row-gap: 5vh;
  align-items: start;
}
.titre-h1 {
  grid-column: 1 / span 9;
  margin: 0;
  font-size: clamp(40px, 5.2vw, 100px);
  font-weight: 500;
  line-height: 0.95;
  letter-spacing: -0.05em;
}
/* Image et texte côte à côte, sur la même ligne, le texte centré sur la hauteur de l'image */
.presentation-image {
  grid-column: 1 / span 6;
  grid-row: 2;
  aspect-ratio: 4 / 3;
  margin-top: 8vh;
  border-radius: 6px;
}
.presentation-texte {
  grid-column: 8 / span 5;
  grid-row: 2;
  align-self: center;
  display: grid;
  gap: 1.4em;
  margin-top: 8vh;
  color: var(--muted);
}
.chapo {
  font-size: var(--text-md);
  line-height: 1.25;
  letter-spacing: -0.02em;
  color: var(--fg);
}
.liens {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1em 2em;
  margin-top: 1em;
}

/* ——— Expertises ——— */
.expertises {
  display: grid;
  row-gap: 24vh;
}
.expertise {
  align-items: center;
}
.expertise-image {
  grid-column: 1 / span 6;
  aspect-ratio: 5 / 4;
  border-radius: 6px;
}
.expertise-texte {
  grid-column: 8 / span 4;
  display: grid;
  justify-items: start;
  gap: 1.3em;
  color: var(--muted);
}
.expertise.inverse .expertise-image {
  grid-column: 7 / -1;
  grid-row: 1;
}
.expertise.inverse .expertise-texte {
  grid-column: 2 / span 4;
  grid-row: 1;
}
.expertise-legende {
  position: absolute;
  left: 1.2em;
  bottom: 1.2em;
  padding: 0.6em 1em;
  border-radius: 999px;
  background: rgba(17, 17, 17, 0.55);
  color: var(--bg);
  backdrop-filter: blur(6px);
}
.expertise-nom {
  margin: 0;
  font-size: clamp(36px, 4.4vw, 84px);
  font-weight: 500;
  line-height: 0.95;
  letter-spacing: -0.05em;
  color: var(--fg);
}
.inclus {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5em;
}
.inclus li {
  padding: 0.55em 0.95em;
  border: 1px solid var(--line);
  border-radius: 999px;
  color: var(--fg);
}

/* ——— Témoignages ——— */
.avis {
  align-items: stretch;
}
.avis-carte {
  grid-column: span 4;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 3em;
  padding: 2.2em;
  border-radius: 6px;
  background: rgba(255, 255, 255, 0.22);
}
.avis-citation {
  margin: 0;
}
.avis-citation p {
  font-size: var(--text-md);
  font-weight: 300;
  line-height: 1.25;
  letter-spacing: -0.02em;
}
.avis-auteur {
  display: flex;
  align-items: center;
  gap: 1em;
}
.avis-vignette {
  width: 3.2em;
  height: 3.2em;
  border-radius: 50%;
  object-fit: cover;
}
.avis-nom {
  display: block;
  font-weight: 500;
}
.avis-role {
  color: var(--muted);
}

/* ——— FAQ ——— */
.faq {
  align-items: start;
}
.faq-titre {
  grid-column: 1 / span 5;
  position: sticky;
  top: calc(var(--header-h) + 3vh);
}
.faq-liste {
  grid-column: 7 / -1;
  border-top: 1px solid var(--line);
}
.question {
  border-bottom: 1px solid var(--line);
}
.question summary {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 2em;
  padding-block: 1.6em;
  cursor: pointer;
  list-style: none;
}
.question summary::-webkit-details-marker {
  display: none;
}
.question-titre {
  margin: 0;
  font-size: var(--text-md);
  font-weight: 500;
  line-height: 1.15;
  letter-spacing: -0.03em;
}
/* Signe + qui devient − à l'ouverture */
.question-signe {
  position: relative;
  flex: none;
  width: 1em;
  height: 1em;
}
.question-signe::before,
.question-signe::after {
  content: '';
  position: absolute;
  left: 0;
  right: 0;
  top: 50%;
  height: 1.5px;
  background: currentColor;
  transition: transform 0.4s var(--ease);
}
.question-signe::after {
  transform: rotate(90deg);
}
.question[open] .question-signe::after {
  transform: rotate(0);
}
.reponse {
  max-width: 36em;
  padding-bottom: 1.8em;
  color: var(--muted);
}

/* ——— Mobile ——— */
@media (max-width: 760px) {
  .bloc {
    margin-top: 22vh;
  }
  .tete .titre-h2,
  .tete-note,
  .presentation-texte,
  .presentation-image,
  .expertise-image,
  .expertise-texte,
  .expertise.inverse .expertise-image,
  .expertise.inverse .expertise-texte,
  .avis-carte,
  .faq-titre,
  .faq-liste {
    grid-column: 1 / -1;
    grid-row: auto;
  }
  .tete {
    row-gap: 2vh;
  }
  .tete-note {
    justify-self: start;
    justify-items: start;
    text-align: left;
  }
  .presentation-image {
    margin-top: 4vh;
  }
  .presentation-texte {
    margin-top: 0;
  }
  .expertise {
    row-gap: 4vh;
  }
  .expertises {
    row-gap: 16vh;
  }
  .faq-titre {
    position: static;
    margin-bottom: 4vh;
  }
}
</style>

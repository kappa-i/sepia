<script setup lang="ts">
import type { Ecran, Projet } from '~/utils/projets'

// Accueil : l'écran télé en plein écran (les projets en vedette), puis une page d'agence riche
// en images et pensée pour le référencement : présentation (titre H1 visible), expertises, témoignages,
// questions fréquentes, puis le footer « Un projet en tête ? ».
// Header superposé : clair sur l'écran (data-header-clair), en « difference » ensuite.
definePageMeta({ accueil: true, overlayHeader: true })

const description =
  'Agence de design & web à Lausanne : création de sites vitrines, de boutiques en ligne et d’identités visuelles sur mesure pour indépendants, PME et startups.'
useSeoMeta({
  title: 'Sepia — Agence web & design à Lausanne : sites vitrines, e-commerce, identité visuelle',
  description,
  ogTitle: 'Sepia — Agence de design & web à Lausanne',
  ogDescription: description,
})

const { $gsap } = useNuxtApp()
const { reduit } = useLeger()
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

// ——— Expertises : chacune illustrée par un projet qui la pratique ———
/**
 * Un projet qui porte ce savoir-faire, pris si possible parmi ceux qui n'illustrent pas déjà
 * une autre expertise (accueil d'abord, puis tous), et un de ses visuels
 */
const dejaPris = new Set<string>()
function illustrer(tag: string) {
  const porte = (p: Projet) => p.tags.some((t) => t.toLowerCase() === tag.toLowerCase())
  const candidats = [...projetsAccueil, ...projets].filter(porte)
  const p = candidats.find((x) => !dejaPris.has(x.slug)) ?? candidats[0] ?? projetsAccueil[0]!
  dejaPris.add(p.slug)
  const v = p.visuels?.find((x) => x.src)
  return { projet: p, image: v?.src ?? p.image }
}
const expertises = [
  {
    nom: 'Sites vitrines',
    tag: 'Site vitrine',
    texte:
      'Un site sur mesure qui présente votre activité et donne envie de vous contacter. Pensé pour le référencement dès la maquette, rapide sur mobile, et simple à mettre à jour vous-même.',
    inclus: ['Design sur mesure', 'Développement', 'Référencement', 'Mises à jour faciles'],
  },
  {
    nom: 'E-commerce',
    tag: 'E-commerce',
    texte:
      'Une boutique en ligne construite autour de vos produits : un catalogue clair, un paiement sécurisé et une gestion des commandes qui ne vous prend pas vos journées.',
    inclus: ['Catalogue', 'Paiement en ligne', 'Livraison', 'Suivi des commandes'],
  },
  {
    nom: 'Identité visuelle',
    tag: 'Identité',
    texte:
      'Logo, couleurs, typographies : une image cohérente et reconnaissable, déclinée de votre site à vos réseaux sociaux et à vos supports imprimés.',
    inclus: ['Logo', 'Palette', 'Typographies', 'Charte graphique'],
  },
].map((e) => ({ ...e, ...illustrer(e.tag) }))

// ——— Témoignages : ceux des fiches projet (CMS) ———
const avis = projets.filter((p) => p.temoignage).slice(0, 3)

// ——— Questions fréquentes (affichées, et décrites pour Google en données structurées) ———
const faq = [
  {
    q: 'Combien coûte la création d’un site internet ?',
    r: 'Chaque projet est chiffré sur mesure, selon le nombre de pages, les fonctionnalités et les contenus à créer. Après un premier échange, vous recevez un devis détaillé, sans surprise.',
  },
  {
    q: 'Combien de temps faut-il pour créer un site ?',
    r: 'Cela dépend de l’ampleur du projet : un site vitrine va plus vite qu’une boutique avec un grand catalogue. Le planning est fixé ensemble dès le départ, étape par étape.',
  },
  {
    q: 'Pourrai-je modifier mon site moi-même ?',
    r: 'Oui. Vos textes, vos images et vos réalisations se mettent à jour depuis une interface simple, sans toucher au code. On vous montre comment faire à la mise en ligne.',
  },
  {
    q: 'Mon site sera-t-il bien référencé sur Google ?',
    r: 'Le référencement est pris en compte dès la conception : structure claire, textes travaillés, pages rapides et adaptées aux mobiles, données structurées pour les moteurs de recherche.',
  },
  {
    q: 'Travaillez-vous seulement avec des clients à Lausanne ?',
    r: 'Le studio est basé à Lausanne et travaille avec des indépendants, des PME et des startups de toute la Suisse romande, en rendez-vous ou à distance.',
  },
]

// Fond blanc cassé (voir main.css), seulement sur l'accueil
useHead({ bodyAttrs: { class: 'page-accueil' } })

// Données structurées : l'agence (service professionnel local) et la FAQ
useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'ProfessionalService',
            name: 'Sepia',
            description,
            email: email,
            areaServed: 'Suisse romande',
            ...(ville ? { address: { '@type': 'PostalAddress', addressLocality: ville, addressCountry: 'CH' } } : {}),
            knowsAbout: ['Création de sites internet', 'Site vitrine', 'E-commerce', 'Identité visuelle', 'Webdesign'],
          },
          {
            '@type': 'FAQPage',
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
      <ProjectScreen :items="ecrans" :interval="7" />
    </section>
    <!-- La page se pose sur la pièce de la télé comme une feuille (coins du haut arrondis) -->
    <div class="feuille">

    <!-- ——— Présentation : le titre de la page, visible ——— -->
    <section id="presentation" class="presentation grid">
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
        <img :src="projetsAccueil[0]!.image" :alt="`${projetsAccueil[0]!.titre} — ${projetsAccueil[0]!.tags.join(', ')}`" loading="lazy" />
      </NuxtLink>
    </section>

    <!-- ——— Expertises : une image, un texte, en alternance ——— -->
    <section class="bloc" aria-labelledby="titre-expertises">
      <div class="tete grid">
        <h2 id="titre-expertises" class="titre-h2">
          <span class="masque"><span>Expertises</span></span>
        </h2>
        <p class="tete-note monte">Trois métiers, une seule équipe : votre site et votre image avancent ensemble.</p>
      </div>
      <ol class="expertises">
        <li v-for="(e, i) in expertises" :key="e.nom" class="expertise grid" :class="{ inverse: i % 2 }">
          <NuxtLink :to="`/projets/${e.projet.slug}`" class="expertise-image visuel" :aria-label="`Exemple : ${e.projet.titre}`">
            <img :src="e.image" :alt="`${e.nom} — projet ${e.projet.titre}`" loading="lazy" />
            <span class="label expertise-legende">Exemple · {{ e.projet.titre }}</span>
          </NuxtLink>
          <div class="expertise-texte">
            <span class="label num monte">{{ numero(i) }}</span>
            <h3 class="expertise-nom monte">{{ e.nom }}</h3>
            <p class="monte">{{ e.texte }}</p>
            <ul class="inclus monte">
              <li v-for="x in e.inclus" :key="x" class="label">{{ x }}</li>
            </ul>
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
            <img :src="p.image" :alt="p.titre" class="avis-vignette" loading="lazy" />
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
  text-align: right;
  max-width: 24em;
  color: var(--muted);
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
  background: #f5f1ea;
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
  background: #ebe5db;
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

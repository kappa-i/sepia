<script setup lang="ts">
/**
 * Services : une section par service (utils/services.ts, textes dans shared/utils/services-liste.ts), chacune avec son ancre
 * (/services#sites-vitrines…) : les « En savoir plus » de l'accueil y mènent directement.
 * TODO : textes provisoires, à relire
 */
useSeoMeta({
  title: 'Services — Sites vitrines, e-commerce, identité visuelle, photo & vidéo à Lausanne | Sepia',
  description:
    'Création de sites vitrines, de boutiques en ligne et d’identités visuelles sur mesure à Lausanne, shootings photo, aftermovies et vidéos pour les réseaux sociaux.',
})

// Données structurées : la liste des services proposés
useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        itemListElement: services.map((s, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'Service',
            '@id': `${siteUrl}/services/#${s.id}`,
            name: s.nom,
            description: s.texte,
            areaServed: ville || 'Lausanne',
            provider: { '@id': idOrganisation, '@type': 'Organization', name: 'Sepia', url: `${siteUrl}/` },
          },
        })),
      }),
    },
  ],
})

const numero = (k: number) => String(k + 1).padStart(2, '0')
const NuxtLink = resolveComponent('NuxtLink')

// Ancres : descente douce jusqu'à la section, au clic dans le sommaire comme en arrivant
// d'une autre page (/services#e-commerce depuis l'accueil, voir router.options.ts)
const route = useRoute()
const router = useRouter()
const { defilerVers } = useDefilement()
function allerA(id: string) {
  router.replace({ hash: `#${id}` })
  defilerVers(id)
}
onMounted(() => {
  if (!route.hash) return
  // Laisse la page s'afficher en haut, puis descend
  setTimeout(() => defilerVers(route.hash), 350)
})

const { $gsap } = useNuxtApp()
const { reduit } = useLeger()
const racine = ref<HTMLElement>()
let ctx: ReturnType<typeof $gsap.context> | undefined
onMounted(() => {
  if (reduit()) return
  ctx = $gsap.context(() => {
    $gsap.utils.toArray<HTMLElement>('.monte').forEach((el) => {
      $gsap.from(el, {
        y: 30,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: { trigger: el, start: 'top 90%' },
      })
    })
  }, racine.value)
})
onBeforeUnmount(() => ctx?.revert())
</script>

<template>
  <div ref="racine" class="page">
    <TitrePage>Services</TitrePage>

    <div class="intro grid">
      <p class="chapo monte">
        Quatre métiers, une seule équipe : votre image, votre site, vos photos et vos vidéos conçus ensemble,
        pour qu'ils parlent d'une même voix.
      </p>
      <!-- Sommaire : chaque entrée mène à l'ancre de son service -->
      <nav class="sommaire monte" aria-label="Services">
        <a
          v-for="(s, k) in services"
          :key="s.id"
          :href="`#${s.id}`"
          class="sommaire-lien"
          @click.prevent="allerA(s.id)"
        >
          <span class="label num">{{ numero(k) }}</span>
          <span class="link">{{ s.nom }}</span>
        </a>
      </nav>
    </div>

    <!-- Plus raconté que l'accueil, mais sobre : un titre, une image, deux paragraphes -->
    <section v-for="(s, k) in services" :id="s.id" :key="s.id" class="service grid" :aria-labelledby="`titre-${s.id}`">
      <span class="label num">{{ numero(k) }}</span>
      <h2 :id="`titre-${s.id}`" class="service-titre">{{ s.nom }}</h2>
      <component
        :is="s.projet ? NuxtLink : 'div'"
        :to="s.projet ? `/projets/${s.projet.slug}` : undefined"
        class="service-image monte"
        :aria-label="s.projet ? `Exemple : ${s.projet.titre}` : undefined"
      >
        <NuxtImg :src="s.image" format="webp" sizes="sm:100vw md:50vw lg:50vw xl:50vw fhd:50vw" :alt="s.projet ? `${s.projet.titre} — ${s.nom}` : s.nom" loading="lazy" />
        <span v-if="s.projet" class="legende label">Exemple · {{ s.projet.titre }} →</span>
      </component>
      <div class="service-texte">
        <p v-for="(x, i) in s.recit" :key="i" class="monte" :class="{ premier: i === 0 }">{{ x }}</p>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page {
  /* Textes secondaires plus foncés : lisibles sur le fond beige (contraste ≥ 4.5:1) */
  --muted: #463f37;
  padding-bottom: 20vh;
}
.intro {
  margin-top: 12vh;
  align-items: start;
}
.chapo {
  grid-column: 1 / span 6;
  margin: 0;
  font-size: var(--text-md);
  line-height: 1.25;
  letter-spacing: -0.02em;
}
.sommaire {
  grid-column: 9 / -1;
  display: grid;
  border-top: 1px solid var(--line);
}
.sommaire-lien {
  display: flex;
  align-items: baseline;
  gap: 1.2em;
  padding: 0.9em 0;
  border-bottom: 1px solid var(--line);
}
.num {
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}

/* Une section par service, ancre comprise : un peu d'air au-dessus quand on y saute */
.service {
  scroll-margin-top: 4vh;
  margin-top: 30vh;
  row-gap: 0;
  align-items: start;
}
.num {
  grid-column: 1 / -1;
  padding-top: 2vh;
}
.service-titre {
  grid-column: 1 / -1;
  margin: 2vh 0 8vh;
  font-size: clamp(40px, 5.2vw, 100px);
  font-weight: 500;
  line-height: 0.95;
  letter-spacing: -0.05em;
}
/* Image panoramique, pleine largeur (l'accueil les met à côté du texte) */
.service-image {
  position: relative;
  grid-column: 1 / -1;
  display: block;
  aspect-ratio: 21 / 9;
  overflow: hidden;
  border-radius: 6px;
  background: var(--line);
}
.service-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 1.2s var(--ease);
}
/* Seulement quand l'image mène à un projet (pas sur Photo & vidéo, sans exemple) */
a.service-image:hover img {
  transform: scale(1.03);
}
.legende {
  position: absolute;
  left: 1em;
  bottom: 1em;
  padding: 0.5em 0.9em;
  border-radius: 99px;
  background: rgba(17, 17, 17, 0.55);
  color: #fff;
  backdrop-filter: blur(8px);
}
/* Le texte, seul dans sa colonne, décalé à droite sous l'image */
.service-texte {
  grid-column: 7 / span 5;
  display: grid;
  gap: 1.4em;
  margin-top: 10vh;
  color: var(--muted);
}
.service-texte p {
  margin: 0;
}
.service-texte .premier {
  font-size: var(--text-md);
  line-height: 1.3;
  letter-spacing: -0.02em;
  color: var(--fg);
}

@media (max-width: 760px) {
  .chapo,
  .sommaire,
  .service-texte,
  .service-titre {
    grid-column: 1 / -1;
  }
  .sommaire {
    margin-top: 6vh;
  }
  .service {
    margin-top: 18vh;
  }
  .service-image {
    aspect-ratio: 4 / 3;
  }
  .service-texte {
    margin-top: 5vh;
  }
}
</style>

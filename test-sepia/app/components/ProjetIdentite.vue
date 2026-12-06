<script setup lang="ts">
/**
 * L'identité du projet, présentée comme un cahier de marque, sans cases ni étiquettes :
 * le logo sur un grand bandeau, la palette en aplats (la première couleur domine, comme
 * dans l'usage), puis les typographies montrées en situation (le nom du projet, une phrase).
 * Clic sur une couleur : son code est copié.
 */
import type { Identite } from '~/utils/projets'

const props = defineProps<{ identite: Identite; titre: string }>()

const { $gsap } = useNuxtApp()
// Mouvement réduit ou mode léger (voir useLeger) : pas d'animation
const { reduit } = useLeger()
const root = ref<HTMLElement>()
const copiee = ref<string | null>(null)
let minuterie: ReturnType<typeof setTimeout> | undefined

/** Texte lisible sur une couleur : clair ou sombre selon sa luminance */
function encre(hex: string) {
  const n = parseInt(hex.slice(1), 16)
  const l = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255
  return l > 0.55 ? '#1a120c' : '#f4ede3'
}

async function copier(hex: string) {
  try {
    await navigator.clipboard.writeText(hex)
    copiee.value = hex
    clearTimeout(minuterie)
    minuterie = setTimeout(() => (copiee.value = null), 1400)
  } catch {
    // Presse-papiers indisponible : tant pis, rien d'autre à faire
  }
}

// Texte d'exemple : la première typo (titres) écrit le nom du projet, les suivantes une phrase
// courte qui contient toutes les lettres de l'alphabet (et des accents), puis les chiffres
const PHRASE = 'Voix ambiguë d’un cœur qui au zéphyr préfère les jattes de kiwis. 0123456789'
// Largeur des aplats : la première couleur domine, les suivantes de moins en moins
const POIDS = [5, 3, 2, 1.4, 1, 1]

// Typos du projet : une police fournie en fichier est chargée sur la page (@font-face) ;
// sinon la famille indiquée, sinon celle du site. Repli : sans ou serif du site.
const FORMATS: Record<string, string> = { woff2: 'woff2', woff: 'woff', ttf: 'truetype', otf: 'opentype' }
const typos = computed(() =>
  props.identite.typos.map((t, i) => {
    const repli = t.serif ? 'var(--font-serif)' : 'var(--font-sans)'
    if (!t.fichier) return { ...t, css: t.famille ?? repli, face: '' }
    // Nom propre au fichier : deux projets ne se marchent pas dessus
    const nom = `typo-${i}-${[...t.fichier].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7).toString(36)}`
    const ext = t.fichier.split('.').pop()!.toLowerCase()
    const format = FORMATS[ext] ? ` format('${FORMATS[ext]}')` : ''
    return {
      ...t,
      // Nom sans guillemets (identifiant CSS valide) : rien à échapper dans l'attribut style
      css: `${nom}, ${repli}`,
      face: `@font-face{font-family:'${nom}';src:url('${t.fichier}')${format};font-display:swap}`,
    }
  }),
)
useHead({
  style: computed(() => {
    const faces = typos.value.map((t) => t.face).join('')
    return faces ? [{ key: 'typos-projet', innerHTML: faces }] : []
  }),
})

let ctx: ReturnType<typeof $gsap.context> | undefined
onMounted(() => {
  if (reduit()) return
  ctx = $gsap.context(() => {
    const tl = $gsap.timeline({ scrollTrigger: { trigger: root.value!, start: 'top 70%', once: true } })
    // Bandeau du logo : dévoilé de bas en haut, le logo arrive juste après
    tl.fromTo(
      '.bandeau',
      { clipPath: 'inset(100% 0% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power4.out', clearProps: 'clipPath' },
    ).from('.logo-mono, .logo-img, .logo-nom', { y: 30, opacity: 0, duration: 1, ease: 'power3.out', stagger: 0.08 }, 0.35)
    // Aplats : posés l'un après l'autre, de gauche à droite
    $gsap.from('.aplat', {
      scaleX: 0,
      transformOrigin: 'left',
      duration: 1,
      ease: 'expo.out',
      stagger: 0.08,
      scrollTrigger: { trigger: '.palette', start: 'top 80%', once: true },
    })
    // Spécimens : chaque ligne monte à son tour
    $gsap.utils.toArray<HTMLElement>('.typo').forEach((el) => {
      $gsap.from(el.querySelectorAll('.typo-infos, .specimen'), {
        y: 40,
        opacity: 0,
        duration: 1,
        ease: 'power3.out',
        stagger: 0.1,
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      })
    })
  }, root.value)
})
onBeforeUnmount(() => {
  ctx?.revert()
  clearTimeout(minuterie)
})
</script>

<template>
  <section ref="root" class="identite grid" aria-label="Identité visuelle">
    <header class="tete">
      <span class="label">Identité</span>
      <p v-if="identite.texte">{{ identite.texte }}</p>
    </header>

    <!-- Logo, seul sur un grand bandeau de sa couleur -->
    <div class="bandeau" :style="{ background: identite.logo.fond, color: identite.logo.encre ?? encre(identite.logo.fond) }">
      <!-- Fichier du logo (SVG, PNG) ; sinon monogramme et nom en texte -->
      <img
        v-if="identite.logo.image"
        :src="identite.logo.image"
        :alt="identite.logo.nom ? `Logo ${identite.logo.nom}` : 'Logo'"
        class="logo-img"
      />
      <template v-else>
        <span class="logo-mono serif">{{ identite.logo.monogramme }}</span>
        <span v-if="identite.logo.nom" class="logo-nom">{{ identite.logo.nom }}</span>
      </template>
    </div>

    <!-- Palette : des aplats de largeurs différentes, nom et code dessous -->
    <div class="palette" role="group" aria-label="Palette de couleurs">
      <button
        v-for="(c, i) in identite.couleurs"
        :key="c.hex"
        type="button"
        class="couleur"
        :style="{ flexGrow: POIDS[i] ?? 1 }"
        :aria-label="`${c.nom}, ${c.hex} : copier le code`"
        @click="copier(c.hex)"
      >
        <span class="aplat" :style="{ background: c.hex }" />
        <span class="couleur-nom">{{ c.nom }}</span>
        <span class="couleur-hex">{{ copiee === c.hex ? 'Copié' : c.hex }}</span>
      </button>
    </div>

    <!-- Typographies, en situation -->
    <div class="typos">
      <div v-for="(t, i) in typos" :key="t.nom" class="typo grid">
        <div class="typo-infos">
          <span class="typo-nom">{{ t.nom }}</span>
          <span class="typo-usage">{{ t.usage }}</span>
        </div>
        <p
          class="specimen"
          :class="{ serif: t.serif, titre: i === 0 }"
          :style="{ fontFamily: t.css }"
        >
          {{ i === 0 ? titre : PHRASE }}
        </p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.identite {
  padding-block: 14vh 4vh;
}
.tete {
  grid-column: 1 / -1;
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 2em;
  margin-bottom: 6vh;
}
.tete .label {
  opacity: 0.6;
}
.tete p {
  margin: 0;
  max-width: 26em;
  font-size: max(16px, 1.35vw);
  line-height: 1.35;
  letter-spacing: -0.01em;
}

/* Logo : grand bandeau plein, angles discrets comme les visuels du site */
.bandeau {
  grid-column: 1 / -1;
  aspect-ratio: 21 / 9;
  display: grid;
  place-items: center;
  align-content: center;
  gap: 0.8em;
  border-radius: 6px;
  overflow: hidden;
}
.logo-mono {
  font-size: max(90px, 13vw);
  line-height: 0.8;
  letter-spacing: -0.04em;
}
.logo-mono.serif {
  font-family: var(--font-serif);
  font-style: italic;
  font-weight: 400;
}
/* Fichier du logo : centré, sans déborder du bandeau */
.logo-img {
  width: min(50%, 560px);
  max-height: 50%;
  object-fit: contain;
}
/* Sur grand écran, le logo prend plus de place dans le bandeau */
@media (min-width: 761px) {
  .logo-img {
    width: min(86%, 1500px);
    max-height: 70%;
  }
}
.logo-nom {
  font-size: var(--text-sm);
  letter-spacing: 0.3em;
  text-transform: uppercase;
}

/* Palette */
.palette {
  grid-column: 1 / -1;
  display: flex;
  gap: var(--gap);
  margin-top: 16vh;
}
.couleur {
  flex-basis: 0;
  min-width: 0;
  display: grid;
  gap: 0.35em;
  padding: 0;
  border: 0;
  background: none;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: copy;
}
.aplat {
  display: block;
  height: max(160px, 30vh);
  margin-bottom: 0.9em;
  border-radius: 6px;
  /* Une couleur proche du fond reste visible */
  box-shadow: inset 0 0 0 1px rgba(17, 17, 17, 0.08);
}
.couleur:focus-visible {
  outline: 1px solid currentColor;
  outline-offset: 4px;
}
.couleur-nom {
  font-size: var(--text-sm);
}
.couleur-hex {
  font-size: var(--text-xs);
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}

/* Typographies : une ligne par typo, le nom à gauche, la police en usage à droite */
.typos {
  grid-column: 1 / -1;
  margin-top: 16vh;
  border-top: 1px solid var(--line);
}
.typo {
  padding: 5vh 0;
  border-bottom: 1px solid var(--line);
  align-items: baseline;
  /* La grille du site a déjà ses marges : ici elle s'aligne sur la section */
  padding-inline: 0;
}
.typo-infos {
  grid-column: 1 / span 3;
  display: grid;
  gap: 0.3em;
}
.typo-nom {
  font-size: var(--text-sm);
}
.typo-usage {
  font-size: var(--text-xs);
  color: var(--muted);
}
.specimen {
  grid-column: 5 / -1;
  margin: 0;
  font-size: var(--text-lg);
  line-height: 1.15;
  letter-spacing: -0.02em;
}
.specimen.titre {
  font-size: max(54px, 8vw);
  line-height: 0.95;
  letter-spacing: -0.04em;
  font-weight: 500;
}
/* Typo serif d'un client : en italique, graisse normale (la classe .serif du site
   n'est plus qu'une graisse légère de Chillax) */
.specimen.serif {
  font-style: italic;
  font-weight: 400;
}

@media (max-width: 760px) {
  .tete {
    flex-direction: column;
  }
  .bandeau {
    aspect-ratio: 4 / 3;
  }
  .logo-img {
    width: 90%;
    max-height: 66%;
  }
  .palette {
    flex-wrap: wrap;
  }
  .couleur {
    flex: 1 1 40% !important;
  }
  .aplat {
    height: 22vh;
  }
  .typo-infos,
  .specimen {
    grid-column: 1 / -1;
  }
  .specimen {
    margin-top: 2vh;
  }
}
</style>

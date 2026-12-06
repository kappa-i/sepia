/**
 * Images optimisées par Nuxt Image (WebP, recompressées, à la bonne taille), écrites en
 * fichiers statiques par `npm run generate` (dossier _ipx/).
 *
 * `grand` : la version plein écran d'un visuel de projet. Toujours la même adresse partout
 * (écran de l'accueil, menu, hero de la page projet, « La suite ») : en passant d'une page à
 * l'autre, l'image est déjà dans le cache, rien ne clignote.
 *
 * Attention : ces adresses doivent être calculées pendant le rendu (setup, template), pas
 * seulement dans le navigateur. Sinon la génération statique ne crée pas le fichier.
 */
export const FORMAT_IMAGE = 'webp'

export function useMedia() {
  const img = useImage()
  /** Adresses locales en JPEG / PNG / WebP seulement (pas de SVG, data URL ni adresse externe) */
  const optimisable = (src?: string): src is string => !!src && /^\/[^/].*\.(jpe?g|png|webp)$/i.test(src)
  const taille = (src: string | undefined, width: number) =>
    optimisable(src) ? img(src, { width, format: FORMAT_IMAGE, quality: 72 }) : src
  return {
    optimisable,
    /** Version plein écran (1920 px de large) */
    grand: (src?: string) => taille(src, 1920),
    /** Largeur choisie, pour une affiche de vidéo ou une petite vignette */
    taille,
  }
}

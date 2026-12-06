/**
 * Défilement doux jusqu'à un élément (ancres de la page Services, « Découvrir le studio »…).
 * Respecte le scroll-margin-top de la cible ; un coup de molette ou un toucher reprend la main.
 * Mouvement réduit ou mode léger (voir useLeger) : saut direct.
 */
export function useDefilement() {
  const { $gsap } = useNuxtApp()
  const { reduit } = useLeger()
  let tw: ReturnType<typeof $gsap.to> | undefined

  function stopper() {
    tw?.kill()
    removeEventListener('wheel', stopper)
    removeEventListener('touchstart', stopper)
  }

  function defilerVers(cible: string | HTMLElement | null) {
    const el = typeof cible === 'string' ? document.getElementById(cible.replace(/^#/, '')) : cible
    if (!el) return
    const marge = parseFloat(getComputedStyle(el).scrollMarginTop) || 0
    const y = Math.max(0, el.getBoundingClientRect().top + scrollY - marge)
    if (reduit()) return scrollTo(0, y)
    const proxy = { y: scrollY }
    const distance = Math.abs(y - scrollY)
    stopper()
    tw = $gsap.to(proxy, {
      y,
      duration: Math.min(1.8, 0.7 + distance / 4000),
      ease: 'power3.inOut',
      onUpdate: () => scrollTo(0, proxy.y),
      onComplete: stopper,
    })
    addEventListener('wheel', stopper, { passive: true })
    addEventListener('touchstart', stopper, { passive: true })
  }

  onBeforeUnmount(stopper)
  return { defilerVers }
}

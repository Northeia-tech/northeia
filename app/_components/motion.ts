// Shared motion runtime: one lazy GSAP load and the media queries for the whole page.

let gsapPromise: Promise<{ gsap: typeof import('gsap').gsap; ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger }> | null = null

// Dynamic import keeps GSAP out of the initial rendering path.
export function loadGsap() {
  gsapPromise ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
    gsap.registerPlugin(ScrollTrigger)
    // Mobile URL bars resize the viewport on every scroll direction change; don't recompute for that.
    ScrollTrigger.config({ ignoreMobileResize: true })
    return { gsap, ScrollTrigger }
  })
  return gsapPromise
}

export const MEDIA = {
  reduced: '(prefers-reduced-motion: reduce)',
  desktop: '(prefers-reduced-motion: no-preference) and (min-width: 960px) and (min-height: 600px) and (pointer: fine)',
  motion: '(prefers-reduced-motion: no-preference)',
}

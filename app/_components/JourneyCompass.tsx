'use client'

import { useEffect, useRef } from 'react'
import CompassGraphic from './CompassGraphic'
import { MEDIA, loadGsap } from './motion'

const BASE = 1200 // intrinsic size; the compass is only ever scaled down from it, so it stays sharp

type Rect = { x: number; y: number; size: number }

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
const ease = (t: number) => t * t * (3 - 2 * t)
const lerp = (a: number, b: number, t: number) => a + (b - a) * t

/**
 * One compass for the whole page. It is a large instrument at four stops ([data-compass-slot]:
 * hero, statement, story, footer) and, everywhere else, a half-dial set into the right edge of the
 * window. It never crosses the content between stops. Position comes from live layout, and every
 * inner state sits on one timeline measured in scroll pixels, so any jump lands on the same frame.
 *
 * Without JS or with reduced motion, static copies inside the slots are shown instead.
 */
export default function JourneyCompass() {
  const shell = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = shell.current
    const page = el?.closest<HTMLElement>('.home-page')
    if (!el || !page) return
    let disposed = false
    let cleanup = () => {}

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (disposed) return
      const media = gsap.matchMedia()
      media.add({ motion: MEDIA.motion, wide: '(min-width: 960px)' }, (context) => {
        const { motion, wide } = context.conditions!
        if (!motion) return
        page.dataset.journey = ''
        const q = gsap.utils.selector(el)
        const slots = Array.from(page.querySelectorAll<HTMLElement>('[data-compass-slot]'))
        const anchors = slots.map((slot) => slot.closest<HTMLElement>('[data-compass-anchor]') ?? slot)
        const grounds = Array.from(page.querySelectorAll<HTMLElement>('[data-ground]'))

        // ——— Where it sits ———
        const dock = (): Rect => {
          const size = wide ? 112 : 52
          return { x: document.documentElement.clientWidth - size / 2, y: window.innerHeight * (wide ? 0.5 : 0.72) - size / 2, size }
        }
        const toRect = (node: HTMLElement): Rect => {
          const r = node.getBoundingClientRect()
          const size = Math.min(r.width, r.height)
          return { x: r.left + (r.width - size) / 2, y: r.top + (r.height - size) / 2, size }
        }
        const render = () => {
          const vh = window.innerHeight
          const remaining = document.documentElement.scrollHeight - vh - window.scrollY
          const tops = anchors.map((anchor) => anchor.getBoundingClientRect().top)
          // A stop is reached when its top passes 45% of the window, or as far as the page lets it go.
          const reached = tops.map((top) => Math.max(vh * 0.45, top - remaining + 1))
          let i = 0
          tops.forEach((top, index) => { if (top <= reached[index] + 0.5) i = index })
          const n = i + 1 < slots.length ? i + 1 : -1
          const direct = n > 0 && slots[n].hasAttribute('data-compass-direct')

          const target = toRect(slots[i])
          let dim = parseFloat(slots[i].dataset.compassDim ?? '1')
          if (!direct && i < slots.length - 1) {
            // Out to the edge first, then down it — the reverse of an arrival.
            const t = clamp01(-tops[i] / (vh * 0.42))
            const out = ease(clamp01(t * 2)), down = ease(clamp01(t * 2 - 1))
            const d = dock()
            target.x = lerp(target.x, d.x, out); target.size = lerp(target.size, d.size, out); target.y = lerp(target.y, d.y, down)
          }
          if (n > 0) {
            const t = clamp01((vh - tops[n]) / Math.max(1, vh - reached[n]))
            const next = toRect(slots[n])
            // Down the edge first, inwards second: arriving from the dock never cuts across the page.
            const across = direct ? ease(t) : ease(clamp01(t * 1.7 - 0.7))
            target.x = lerp(target.x, next.x, across); target.size = lerp(target.size, next.size, across)
            target.y = lerp(target.y, next.y, ease(t))
            dim = lerp(dim, parseFloat(slots[n].dataset.compassDim ?? '1'), ease(t))
          }
          el.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) scale(${target.size / BASE})`
          el.style.opacity = dim.toFixed(3)
          el.classList.toggle('is-small', target.size < 150)
          const middle = target.y + target.size / 2
          const ground = grounds.find((g) => { const r = g.getBoundingClientRect(); return r.top <= middle && r.bottom > middle })
          if (ground) el.dataset.on = ground.dataset.ground
        }

        // Render only while something is moving (scroll plus the time scrubbed layouts need to settle).
        let idle = 91
        const tick = () => { render(); if (++idle > 90) gsap.ticker.remove(tick) }
        // Reset the count before adding: if GSAP's ticker was asleep, `add` runs `tick` on the spot,
        // and a stale count would unhook it for good.
        const wake = () => { const resting = idle > 90; idle = 0; if (resting) gsap.ticker.add(tick) }
        window.addEventListener('scroll', wake, { passive: true })
        window.addEventListener('resize', wake)
        ScrollTrigger.addEventListener('refresh', wake)
        render()
        wake()

        // ——— What it is doing ———
        const needle = q('.c-needle'), north = q('.c-needle-north'), south = q('.c-needle-south, .c-hub')
        const works = q('.c-works'), dial = q('.c-dial'), scale = q('.c-scale'), rose = q('.c-rose')
        const peaks = q('.c-peaks'), river = q('.c-river')
        gsap.set([needle, dial, scale, rose], { transformOrigin: '50% 50%' })
        gsap.set(needle, { rotation: 28 })
        gsap.set(north, { transformOrigin: '50% 100%' })
        gsap.set(peaks, { strokeDashoffset: 1, opacity: 1 })
        gsap.set(river, { opacity: 0 })
        const master = gsap.timeline({ paused: true, defaults: { ease: 'none', immediateRender: false } })

        const build = () => {
          const vh = window.innerHeight
          const line = vh * (wide ? 0.5 : 0.72) // where the eye reads the chapters
          const max = Math.max(1, document.documentElement.scrollHeight - vh)
          const box = (selector: string) => { const r = page.querySelector(selector)!.getBoundingClientRect(); return { top: r.top + window.scrollY, bottom: r.bottom + window.scrollY } }
          const intro = box('.story-intro'), chapters = box('.story-chapters')
          master.clear()

          const start = chapters.top - line, beat = (chapters.bottom - chapters.top) / 3
          const rings: [Element[], number][] = [[dial, -50], [scale, 105], [rose, -78]]

          // Statement and 01 Enxergar: the needle loses its bearing and the rings drift apart.
          const from = Math.max(0, intro.top - vh * 0.6), until = intro.bottom - vh
          master.fromTo(needle, { rotation: 28 }, { rotation: -150, duration: until - from }, from)
          rings.forEach(([ring, off]) => master.fromTo(ring, { rotation: 0 }, { rotation: off, duration: start + beat * 0.3 - from }, from))

          // 02 Direcionar: ring by ring they line up again, and the needle settles on north.
          rings.forEach(([ring, off], i) => master.fromTo(ring, { rotation: off }, { rotation: 0, duration: beat * 0.6, ease: 'power2.inOut' }, start + beat * (0.55 + i * 0.2)))
          master.fromTo(needle, { rotation: -150 }, { rotation: 0, duration: beat * 0.6, ease: 'power2.inOut' }, start + beat * 1.05)

          // 03 Construir — the compass becomes the symbol: path, peaks and north.
          const toMark = (at: number, length: number) => {
            master.fromTo(works, { opacity: 1 }, { opacity: 0, duration: length * 0.55 }, at)
            master.fromTo(south, { opacity: 1 }, { opacity: 0, duration: length * 0.4 }, at)
            master.fromTo(north, { y: 0, scaleY: 1 }, { y: -214, scaleY: 0.635, duration: length * 0.7, ease: 'power2.inOut' }, at)
            master.fromTo(peaks, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: length * 0.65 }, at + length * 0.2)
            master.fromTo(river, { opacity: 0 }, { opacity: 1, duration: length * 0.25 }, at + length * 0.75)
          }
          toMark(start + beat * 1.95, beat * 0.5)

          // Back to a working compass before it docks on the edge.
          const back = { at: chapters.bottom - line, length: vh * 0.3 }
          master.fromTo(river, { opacity: 1 }, { opacity: 0, duration: back.length * 0.4 }, back.at)
          master.fromTo(peaks, { strokeDashoffset: 0 }, { strokeDashoffset: 1, duration: back.length * 0.7 }, back.at)
          master.fromTo(north, { y: -214, scaleY: 0.635 }, { y: 0, scaleY: 1, duration: back.length }, back.at)
          master.fromTo([...works, ...south], { opacity: 0 }, { opacity: 1, duration: back.length * 0.6 }, back.at + back.length * 0.4)

          // Docked: the needle reads out progress, from north down to south on the visible half.
          const home = Math.max(back.at + back.length + 1, max - vh * 0.42)
          master.fromTo(needle, { rotation: 0 }, { rotation: -180, duration: home - back.at - back.length }, back.at + back.length)
          // Home: it comes back round to north and rests as the Northeia symbol.
          master.fromTo(needle, { rotation: -180 }, { rotation: -360, duration: (max - home) * 0.5 }, home)
          toMark(home + (max - home) * 0.45, (max - home) * 0.53)
          master.set({}, {}, max)
          master.time(window.scrollY)
        }
        const chase = gsap.quickTo(master, 'time', { duration: 0.6, ease: 'power3' })
        const driver = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (self) => chase(self.scroll()), onRefresh: build })
        build()
        ScrollTrigger.refresh()

        return () => {
          driver.kill()
          master.kill()
          gsap.ticker.remove(tick)
          window.removeEventListener('scroll', wake)
          window.removeEventListener('resize', wake)
          ScrollTrigger.removeEventListener('refresh', wake)
          delete page.dataset.journey
          el.removeAttribute('style')
        }
      }, el)
      cleanup = () => media.revert()
    }).catch(() => { /* Static compasses remain in place if the motion chunk fails. */ })

    return () => { disposed = true; cleanup() }
  }, [])

  return (
    <div ref={shell} className="journey-compass" data-on="night" aria-hidden="true">
      <CompassGraphic />
    </div>
  )
}

'use client'

import { useEffect, useRef } from 'react'
import CompassGraphic, { compassPoints } from './CompassGraphic'
import { MEDIA, isConstrained, loadGsap } from './motion'

const BASE = 600 // intrinsic size of the travelling element; it is only ever scaled by transform

const TONES = {
  dark: { '--cm': '#c4e68b', '--cd': '#8ba798', '--na': '#e5f6c9', '--nb': '#789b79', '--ns': '#416258', '--hub': '#0b171e' },
  light: { '--cm': '#496b45', '--cd': '#718b70', '--na': '#4f7d68', '--nb': '#102f32', '--ns': '#a9bdb0', '--hub': '#f6f6f1' },
} as const
type Tone = keyof typeof TONES
type Rect = { x: number; y: number; size: number }

const clamp01 = (n: number) => Math.min(1, Math.max(0, n))
const ease = (t: number) => t * t * (3 - 2 * t) // smoothstep: departures and arrivals settle softly
const mix = (a: Rect, b: Rect, t: number): Rect => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t, size: a.size + (b.size - a.size) * t })

/**
 * One compass for the whole page. Sections declare where it should sit with `data-compass-slot`;
 * this layer flies the same instrument between those slots as you scroll, docking as a small
 * badge between stops. Everything is derived from live layout, so it tracks the real scroll
 * position in both directions. Without JS or with reduced motion, static copies in the slots show.
 */
export default function JourneyCompass() {
  const shell = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = shell.current
    const page = el?.closest<HTMLElement>('.home-page')
    if (!el || !page) return
    let disposed = false
    let cleanup = () => {}

    Promise.all([loadGsap(), isConstrained()]).then(([{ gsap, ScrollTrigger }, constrained]) => {
      if (disposed) return
      const media = gsap.matchMedia()
      media.add({ motion: MEDIA.motion, desktop: MEDIA.desktop, wide: '(min-width: 1024px)' }, (context) => {
        const { motion, desktop, wide } = context.conditions!
        if (!motion) return
        page.dataset.journey = ''
        const q = gsap.utils.selector(el)
        const tilt = q('.journey-compass-tilt')[0]
        const disc = q('.journey-compass-disc')[0]
        const slots = Array.from(page.querySelectorAll<HTMLElement>('[data-compass-slot]'))
        const tones = slots.map((slot) => (slot.dataset.compassTone as Tone) || 'dark')
        const toneMixers = Object.fromEntries(Object.keys(TONES.dark).map((key) => [key, gsap.utils.interpolate(TONES.dark[key as keyof typeof TONES.dark], TONES.light[key as keyof typeof TONES.light])]))

        // Where the compass waits between stops: centred in the right gutter on wide screens,
        // a bottom-right badge elsewhere.
        const dock = (): Rect => {
          const vw = document.documentElement.clientWidth
          const vh = window.innerHeight
          if (wide) {
            const size = 48
            const gutter = Math.max(64, (vw - 1192) / 2)
            return { x: Math.min(vw - size - 10, vw - gutter / 2 - size / 2), y: vh / 2 - size / 2, size }
          }
          return { x: vw - 52 - 14, y: vh - 52 - 14, size: 52 }
        }

        let lastTone = -1
        let lastLine = 0
        const render = () => {
          const vh = window.innerHeight
          const maxScroll = document.documentElement.scrollHeight - vh
          const rects = slots.map((slot) => slot.getBoundingClientRect())
          // A slot has "arrived" once its top reaches 55% of the viewport, or the furthest it can
          // reach at the bottom of the page (so the final stop always completes).
          const arrivedTop = rects.map((r) => Math.max(vh * 0.55, r.top - (maxScroll - window.scrollY) + 1))
          let i = 0
          rects.forEach((r, index) => { if (r.top <= arrivedTop[index] + 0.5) i = index })
          const toRect = (r: DOMRect): Rect => { const size = Math.min(r.width, r.height); return { x: r.left + (r.width - size) / 2, y: r.top + (r.height - size) / 2, size } }

          const current = toRect(rects[i])
          const leave = ease(clamp01(-rects[i].top / (rects[i].height * 0.9)))
          let target = mix(current, dock(), leave)
          let arrive = 0
          const n = i + 1
          if (n < slots.length) {
            arrive = ease(clamp01((vh - rects[n].top) / Math.max(1, vh - arrivedTop[n])))
            target = mix(target, toRect(rects[n]), arrive)
          }

          const scale = target.size / BASE
          el.style.transform = `translate3d(${target.x}px, ${target.y}px, 0) scale(${scale})`
          const docked = leave * (1 - arrive)
          // Keep hairlines visible however small the compass gets; the docked badge gets bolder strokes.
          const line = Math.max(1, (0.8 + 1.4 * docked) / scale)
          if (Math.abs(line - lastLine) / line > 0.04) { el.style.setProperty('--line', line.toFixed(2)); lastLine = line }
          disc.style.opacity = docked.toFixed(3)

          // Colour follows the stop it is leaving/approaching; the dock badge is always dark.
          const fromLight = tones[i] === 'light' ? 1 - leave : 0
          const toLight = n < slots.length && tones[n] === 'light' ? 1 : 0
          const light = Math.round((fromLight + (toLight - fromLight) * arrive) * 100) / 100
          if (light !== lastTone) {
            for (const key in toneMixers) el.style.setProperty(key, toneMixers[key](light))
            lastTone = light
          }
        }

        // Render on every frame while scrolling or while scrubbed layouts are still settling.
        let idleFrames = 0
        const tick = () => { render(); if (++idleFrames > 90) gsap.ticker.remove(tick) }
        const wake = () => { if (idleFrames > 90) gsap.ticker.add(tick); idleFrames = 0 }
        idleFrames = 91
        wake()
        window.addEventListener('scroll', wake, { passive: true })
        window.addEventListener('resize', wake)
        ScrollTrigger.addEventListener('refresh', wake)

        // ——— The instrument's inner states, one chapter of the story per scroll range ———
        const needle = q('.compass-needle'), orbits = q('.compass-orbits'), points = q('.compass-point'), path = q('.compass-path'), stones = q('.compass-milestone')
        gsap.set(needle, { transformOrigin: '50% 54.55%', rotation: 28, scale: 1, y: 0 })
        gsap.set(orbits, { transformOrigin: '50% 50%', rotation: 0, scale: 1, opacity: 1 })
        gsap.set(points, { x: 0, y: 0, opacity: 1 })
        gsap.set(path, { strokeDashoffset: 1, opacity: 0 })
        gsap.set(stones, { opacity: 0, scale: 0.6, transformOrigin: 'center' })
        const no = { immediateRender: false }
        const full = !constrained

        // One master timeline whose time unit is "pixels of scroll". Every inner state lives on it,
        // so jumps, anchors and reverse scrolling always resolve to the same frame — no competing triggers.
        const master = gsap.timeline({ paused: true, defaults: { ease: 'none' } })
        const docTop = (selector: string) => { const node = page.querySelector<HTMLElement>(selector); return node ? node.getBoundingClientRect().top + window.scrollY : 0 }
        const docBottom = (selector: string) => { const node = page.querySelector<HTMLElement>(selector); return node ? node.getBoundingClientRect().bottom + window.scrollY : 0 }
        const build = () => {
          const vh = window.innerHeight
          const max = Math.max(1, document.documentElement.scrollHeight - vh)
          const span = (from: number, to: number) => ({ at: Math.max(0, from), length: Math.max(1, to - from) })
          master.clear()

          // Intro: "vamos encontrar a direção" — the needle searches, signals scatter.
          const search = span(docTop('.story-intro') - vh, docBottom('.story-intro') - vh)
          master.fromTo(needle, { rotation: 28 }, { rotation: -130, duration: search.length, ...no }, search.at)
          if (full) master.fromTo(points, { x: 0, y: 0, opacity: 1 }, { x: (k: number) => compassPoints[k].dx, y: (k: number) => compassPoints[k].dy, opacity: 0.35, duration: search.length, ...no }, search.at)
          master.fromTo(orbits, { rotation: 0, scale: 1, opacity: 1 }, { rotation: -35, scale: 0.8, opacity: 0.3, duration: search.length, ...no }, search.at)

          // Chapters (three beats): signals converge → needle finds north → the path is drawn.
          const story = span(docTop('.story-chapters') - vh / 2, docBottom('.story-chapters') - vh / 2)
          const beat = story.length / 3
          const at = (n: number) => story.at + n * beat
          if (full) master.fromTo(points, { x: (k: number) => compassPoints[k].dx, y: (k: number) => compassPoints[k].dy, opacity: 0.35 }, { x: 0, y: 0, opacity: 1, duration: 1.1 * beat, ...no }, at(0))
          master.fromTo(orbits, { rotation: -35, scale: 0.8, opacity: 0.3 }, { rotation: 0, scale: 1, opacity: 1, duration: 1.1 * beat, ...no }, at(0))
          master.fromTo(needle, { rotation: -130 }, { rotation: 0, duration: 0.8 * beat, ...no }, at(1))
          master.fromTo(orbits, { rotation: 0, scale: 1, opacity: 1 }, { rotation: 35, scale: 1.08, opacity: 0.35, duration: beat, ...no }, at(2))
          master.fromTo(points, { opacity: 1 }, { opacity: 0.2, duration: 0.8 * beat, ...no }, at(2))
          master.fromTo(needle, { scale: 1, y: 0 }, { scale: 0.5, y: -100, duration: 0.9 * beat, ...no }, at(2))
          master.fromTo(path, { strokeDashoffset: 1, opacity: 0 }, { strokeDashoffset: 0, opacity: 1, duration: 0.9 * beat, ...no }, at(2.05))
          master.fromTo(stones, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, stagger: 0.15 * beat, duration: 0.4 * beat, ...no }, at(2.15))

          // After the story: the compass returns to its clean form to travel with the visitor.
          const settle = span(Math.max(story.at + story.length, docTop('.story-outro') - vh / 2), docBottom('.story-outro') - vh / 2)
          master.fromTo(needle, { scale: 0.5, y: -100 }, { scale: 1, y: 0, duration: settle.length, ...no }, settle.at)
          master.fromTo(orbits, { rotation: 35, scale: 1.08, opacity: 0.35 }, { rotation: 0, scale: 1, opacity: 1, duration: settle.length, ...no }, settle.at)
          master.fromTo(points, { opacity: 0.2 }, { opacity: 1, duration: settle.length, ...no }, settle.at)
          master.fromTo([path, stones], { opacity: 1 }, { opacity: 0, duration: settle.length, ...no }, settle.at)

          // The rest of the page: one full sweep, so the needle lands back on north at the footer.
          const sweep = span(Math.max(settle.at + settle.length, docTop('#atuacao') - vh / 2), max)
          master.fromTo(needle, { rotation: 0 }, { rotation: 360, duration: sweep.length, ...no }, sweep.at)
          master.fromTo(orbits, { rotation: 0 }, { rotation: -90, duration: sweep.length, ...no }, sweep.at)
          master.set({}, {}, max) // the timeline always spans the whole page
          master.time(window.scrollY)
        }
        // Smoothly chase the scroll position (the same 0.6s feel as a scrub), in either direction.
        const chase = gsap.quickTo(master, 'time', { duration: 0.6, ease: 'power3' })
        const driver = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: (self) => chase(self.scroll()), onRefresh: build })
        build()

        // Pointer tilt while the compass is in the hero.
        const listeners: Array<() => void> = []
        const hero = page.querySelector<HTMLElement>('#inicio')
        if (desktop && full && hero) {
          gsap.set(tilt, { transformPerspective: 900 })
          const tiltX = gsap.quickTo(tilt, 'rotationX', { duration: 0.8, ease: 'power3.out' })
          const tiltY = gsap.quickTo(tilt, 'rotationY', { duration: 0.8, ease: 'power3.out' })
          const move = (event: PointerEvent) => {
            const rect = hero.getBoundingClientRect()
            tiltY(((event.clientX - rect.left) / rect.width - 0.5) * 16)
            tiltX(-((event.clientY - rect.top) / rect.height - 0.5) * 16)
          }
          const reset = () => { tiltX(0); tiltY(0) }
          const onScroll = () => { if (window.scrollY > hero.offsetHeight * 0.3) reset() }
          hero.addEventListener('pointermove', move)
          hero.addEventListener('pointerleave', reset)
          window.addEventListener('scroll', onScroll, { passive: true })
          listeners.push(() => { hero.removeEventListener('pointermove', move); hero.removeEventListener('pointerleave', reset); window.removeEventListener('scroll', onScroll) })
        }

        ScrollTrigger.refresh()
        return () => {
          driver.kill()
          master.kill()
          listeners.forEach((remove) => remove())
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
    <div ref={shell} className="journey-compass" aria-hidden="true">
      <div className="journey-compass-disc" />
      <div className="journey-compass-tilt"><CompassGraphic /></div>
    </div>
  )
}

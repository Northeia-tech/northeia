'use client'

import { useEffect } from 'react'
import { MEDIA, loadGsap } from './motion'

/**
 * Page-wide motion around the story. One rule throughout: scroll is the crank. Pointers travel
 * along their rulers, the service machines run, and text arrives. Content is complete without it.
 */
export default function ScrollDirector() {
  useEffect(() => {
    const page = document.querySelector<HTMLElement>('.home-page')
    if (!page) return
    let disposed = false
    let cleanup = () => {}

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (disposed) return
      const media = gsap.matchMedia()
      media.add(MEDIA.motion, () => {
        const q = gsap.utils.selector(page)

        gsap.to(q('.hero-copy'), { y: -90, opacity: 0, ease: 'none', scrollTrigger: { trigger: '#inicio', start: 'top top', end: 'bottom 35%', scrub: true } })

        // `clamp` keeps reveals near the end of the page reachable.
        q('[data-reveal]').forEach((item) => {
          gsap.fromTo(item, { opacity: 0, y: 36 }, { opacity: 1, y: 0, ease: 'none', scrollTrigger: { trigger: item, start: 'top 96%', end: 'clamp(top 76%)', scrub: 0.3 } })
        })

        // Section rulers: the pointer shows how far through the section you are.
        q('.sheet > .ruler .ruler-pointer').forEach((pointer) => {
          const sheet = pointer.closest('.sheet')!
          gsap.fromTo(pointer, { left: '0%' }, { left: '100%', ease: 'none', scrollTrigger: { trigger: sheet, start: 'top 80%', end: 'bottom 60%', scrub: 0.4 } })
        })

        // Method: the same pointer walks the four steps and each one switches on as it passes.
        const track = q('.process')[0]
        const steps = q('.process-step')
        if (track) {
          const walk = ({ progress }: { progress: number }) => {
            track.style.setProperty('--progress', progress.toFixed(4))
            steps.forEach((step, i) => step.classList.toggle('is-active', progress > (i + 0.15) / steps.length))
          }
          walk({ progress: 0 })
          ScrollTrigger.create({ trigger: track, start: 'top 75%', end: 'bottom 45%', onUpdate: walk, onRefresh: walk })
        }

        // Service machines.
        q('.mechanism').forEach((machine) => {
          const m = gsap.utils.selector(machine)
          const run = (end: string) => gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: machine, start: 'top 95%', end, scrub: 0.5 } })
          switch (machine.dataset.mechanism) {
            case 'probe':
              // Sweeps past every bar, overshoots, then settles on the one that is out of line.
              run('top 30%').fromTo(m('.m-probe'), { x: -176 }, { x: 88, duration: 0.65 }).to(m('.m-probe'), { x: 0, duration: 0.35, ease: 'power2.out' })
              break
            case 'gauge':
              gsap.set(m('.m-hand'), { transformOrigin: '50% 50%' })
              run('top 30%').fromTo(m('.m-flow'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.12, duration: 0.5 }).fromTo(m('.m-hand'), { rotation: -125 }, { rotation: 0, duration: 0.6, ease: 'power2.out' }, 0.35)
              break
            case 'gears': {
              // 24 : 16 : 12 teeth, so each gear turns at its true speed.
              const turn = 240
              gsap.set(m('.m-gear-a, .m-gear-b, .m-gear-c'), { transformOrigin: '50% 50%' })
              run('bottom top')
                .fromTo(m('.m-gear-a'), { rotation: 0 }, { rotation: turn }, 0)
                .fromTo(m('.m-gear-b'), { rotation: 0 }, { rotation: -turn * (24 / 16) }, 0)
                .fromTo(m('.m-gear-c'), { rotation: 0 }, { rotation: turn * (24 / 12) }, 0)
              break
            }
            case 'frame':
              run('top 30%')
                .fromTo(m('.m-tier'), { x: (_: number, tier: SVGGElement) => Number(tier.dataset.from) }, { x: 0, stagger: 0.18, duration: 0.5, ease: 'power2.inOut' })
                .fromTo(m('.m-flag'), { opacity: 0, y: -8 }, { opacity: 1, y: 0, duration: 0.15 })
          }
        })

        gsap.fromTo(q('.manifesto-quote .word'), { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: q('.manifesto-quote')[0], start: 'top 80%', end: 'bottom 50%', scrub: 0.4 } })
        return () => {
          track?.style.removeProperty('--progress')
          steps.forEach((step) => step.classList.remove('is-active'))
        }
      }, page)

      const refresh = () => { if (!disposed) ScrollTrigger.refresh() }
      // Opening a question or the contact form makes the page taller: measure everything again.
      let height = page.offsetHeight
      let pending = 0
      const observer = new ResizeObserver(() => {
        if (page.offsetHeight === height) return
        height = page.offsetHeight
        window.clearTimeout(pending)
        pending = window.setTimeout(refresh, 150)
      })
      observer.observe(page)
      cleanup = () => { observer.disconnect(); window.clearTimeout(pending); media.revert() }
      document.fonts.ready.then(refresh)
      if (document.readyState !== 'complete') window.addEventListener('load', refresh, { once: true })
    }).catch(() => { /* Optional enhancement: the page is complete without it. */ })

    return () => { disposed = true; cleanup() }
  }, [])

  return null
}

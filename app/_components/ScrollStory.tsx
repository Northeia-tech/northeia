'use client'

import { useEffect, useRef } from 'react'
import Words from './Words'
import CompassGraphic from './CompassGraphic'
import { MEDIA, loadGsap } from './motion'

const chapters = [
  { label: 'Enxergar', title: 'Informação existe. Clareza, nem sempre.', text: 'Planilhas, processos e sistemas contam partes da história. Primeiro, conectamos os pontos para entender o que está travando sua operação.' },
  { label: 'Direcionar', title: 'Quando as peças se conectam, o norte aparece.', text: 'Transformamos dados em entendimento. O que importa fica visível, e as prioridades deixam de disputar a sua atenção.' },
  { label: 'Construir', title: 'Direção só faz sentido quando vira movimento.', text: 'Sistemas, integrações e automações colocam a estratégia em prática. Uma mudança de cada vez, conectada ao seu negócio.' },
]

/** The held statement and the three chapters. The compass itself is animated by JourneyCompass. */
export default function ScrollStory() {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const element = root.current
    if (!element) return
    let disposed = false
    let cleanup = () => {}

    loadGsap().then(({ gsap, ScrollTrigger }) => {
      if (disposed) return
      const media = gsap.matchMedia()
      media.add({ motion: MEDIA.motion, wide: '(min-width: 960px)' }, (context) => {
        const { motion, wide } = context.conditions!
        if (!motion) return
        const q = gsap.utils.selector(element)
        const line = wide ? '50%' : '72%'

        const intro = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: q('.story-intro')[0], start: 'top 40%', end: 'bottom bottom', scrub: 0.4 } })
        intro.fromTo(q('.story-statement .word'), { opacity: 0.14 }, { opacity: 1, stagger: 0.08, duration: 0.25 }, 0)
        intro.to(q('.story-intro-copy'), { opacity: 0, duration: 0.3 }, '>+0.35')

        q('.story-chapter').forEach((chapter, index) => {
          const focus = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: chapter, start: `top ${wide ? 80 : 95}%`, end: `bottom ${wide ? 20 : 45}%`, scrub: 0.3 } })
          focus.fromTo(chapter, { opacity: 0.15 }, { opacity: 1, duration: 0.25 }, 0).to(chapter, { opacity: 0.15, duration: 0.2 }, 0.8)
          ScrollTrigger.create({ trigger: chapter, start: `top ${line}`, end: `bottom ${line}`, toggleClass: { targets: q('.story-readout li')[index], className: 'is-active' } })
        })
        gsap.fromTo(q('.story-readout .ruler-pointer'), { left: '0%' }, { left: '100%', ease: 'none', scrollTrigger: { trigger: q('.story-chapters')[0], start: `top ${line}`, end: `bottom ${line}`, scrub: 0.4 } })
      }, element)
      cleanup = () => media.revert()
    }).catch(() => { /* The story reads as plain text without the motion chunk. */ })
    return () => { disposed = true; cleanup() }
  }, [])

  return (
    <section id="abordagem" className="story" ref={root} data-ground="night" aria-label="Da complexidade à direção">
      <div className="story-intro">
        <div className="story-intro-stage" data-compass-anchor>
          <div className="story-intro-slot" data-compass-slot data-compass-direct data-compass-dim="0.24" aria-hidden="true" />
          <div className="story-intro-copy">
            <p className="story-statement">
              <Words text="Seu negócio tem um próximo passo." />
              <Words text="Vamos encontrar a direção." />
            </p>
            <a href="#atuacao" className="link">Ir direto às soluções</a>
          </div>
        </div>
      </div>
      <div className="story-layout">
        <div className="story-visual" aria-hidden="true">
          <div className="story-slot" data-compass-slot data-compass-direct><CompassGraphic className="compass-static" /></div>
          <div className="story-readout">
            <ol>{chapters.map((chapter) => <li key={chapter.label}>{chapter.label}</li>)}</ol>
            <div className="ruler"><span className="ruler-pointer" /></div>
          </div>
        </div>
        <div className="story-chapters">
          {chapters.map((chapter, index) => (
            <article className="story-chapter" key={chapter.label}>
              <p className="step-name"><span>{index + 1}</span>{chapter.label}</p>
              <h2>{chapter.title}</h2>
              <p>{chapter.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

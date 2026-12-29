'use client'

import { useEffect, useState } from 'react'
import Brand from './_components/Brand'
import ScrollStory from './_components/ScrollStory'
import ScrollDirector from './_components/ScrollDirector'
import Words from './_components/Words'
import JourneyCompass from './_components/JourneyCompass'
import CompassGraphic from './_components/CompassGraphic'
import Mechanism, { type MechanismKind } from './_components/Mechanism'
import ContactForm from './_components/ContactForm'
import { CookieSettingsButton } from './_components/CookieConsent'

const services: { machine: MechanismKind; title: string; text: string; outcome: string }[] = [
  {
    machine: 'probe',
    title: 'Diagnóstico profundo',
    text: 'Seu time trabalha muito, mas os mesmos problemas voltam? Mapeamos a operação para identificar gargalos e definir o que resolver primeiro.',
    outcome: 'Mais clareza sobre causas, prioridades e próximos passos.',
  },
  {
    machine: 'gauge',
    title: 'Inteligência de negócio',
    text: 'Planilhas e relatórios contam histórias diferentes? Conectamos dados e organizamos indicadores para você acompanhar o que importa.',
    outcome: 'Uma visão do negócio que ajuda a tomar decisões.',
  },
  {
    machine: 'gears',
    title: 'Sistemas e automação',
    text: 'Sua equipe perde tempo copiando dados e repetindo tarefas? Desenvolvemos sistemas e integrações a partir da sua rotina real.',
    outcome: 'Menos trabalho manual e mais tempo para o que exige atenção.',
  },
  {
    machine: 'frame',
    title: 'Estrutura para crescer',
    text: 'Tudo precisa passar por você? Organizamos processos, responsabilidades e rotinas de gestão para reduzir a dependência de improvisos.',
    outcome: 'Uma operação mais organizada para sustentar o crescimento.',
  },
]

const projects = [
  {
    title: 'OdontoPRO',
    kind: 'Software para clínicas',
    text: 'Aplicação de agendamento com página para pacientes e painel de gestão. Inclui horários conforme o serviço e o expediente, autenticação e assinaturas.',
    href: 'https://odontopro-coral.vercel.app',
    action: 'Explorar o projeto',
  },
  {
    title: 'Site Services Copilot',
    kind: 'Dados e IA aplicada',
    text: 'Dashboard operacional com perguntas de negócio em linguagem natural. Combina dados agregados, gráficos e um copiloto de IA, com publicação no Google Cloud Run.',
    href: 'https://gustav-stack.github.io/Portfolio/#projetos',
    action: 'Ver detalhes no portfólio',
  },
]

const processSteps = [
  ['Investigar', 'Escutamos, observamos e conectamos dados para compreender a realidade por inteiro.'],
  ['Revelar', 'Tornamos visíveis as causas e os padrões que explicam os resultados atuais.'],
  ['Direcionar', 'Traduzimos entendimento em prioridades, decisões e um caminho claro.'],
  ['Construir', 'Implementamos as mudanças e acompanhamos a evolução lado a lado.'],
]

const principles = [
  ['Verdade', 'Enxergar a realidade como ela é.'],
  ['Integração', 'Conectar o que parece isolado.'],
  ['Construção', 'Transformar visão em evolução.'],
]

const questions = [
  ['Ainda não sei exatamente qual é o problema. Posso entrar em contato?', 'Sim. Conte os sintomas: atrasos, retrabalho, falta de visibilidade ou decisões difíceis. A conversa inicial ajuda a entender o contexto e avaliar por onde começar.'],
  ['Preciso trocar todos os meus sistemas?', 'A necessidade de mudanças depende do diagnóstico. Primeiro entendemos as ferramentas e os processos atuais para avaliar o que pode ser aproveitado, integrado ou melhorado.'],
  ['Vocês só fazem o diagnóstico ou também implementam?', 'Atuamos nas duas frentes. Conforme o escopo, podemos trabalhar no diagnóstico, nos indicadores, nos processos e no desenvolvimento de sistemas e automações.'],
  ['Quanto custa e quanto tempo leva?', 'O investimento e o prazo dependem do desafio, das integrações e do escopo. Essas condições são definidas em uma proposta antes do início do projeto.'],
]

/** The graduated edge that opens every section; its pointer shows where you are in it. */
const Ruler = () => <div className="ruler" aria-hidden="true"><span className="ruler-pointer" /></div>

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => {
    if (!menuOpen) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        document.querySelector<HTMLButtonElement>('.mobile-menu')?.focus()
      }
    }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [menuOpen])

  return (
    <div className="home-page">
      <a href="#conteudo" className="skip-link">Pular para o conteúdo</a>
      <ScrollDirector />
      <JourneyCompass />

      <header className="site-header">
        <a href="#inicio" aria-label="Northeia — início" onClick={() => setMenuOpen(false)}><Brand /></a>
        <nav id="main-navigation" className={`main-navigation ${menuOpen ? 'is-open' : ''}`} aria-label="Navegação principal" onClick={() => setMenuOpen(false)}>
          <a href="#atuacao">Atuação</a>
          <a href="#projetos">Projetos</a>
          <a href="#metodo">Método</a>
          <a href="#duvidas">Dúvidas</a>
        </nav>
        <button type="button" className="mobile-menu" aria-controls="main-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? 'Fechar' : 'Menu'}</button>
        <a href="#contato" className="btn btn-quiet header-contact" onClick={() => setMenuOpen(false)}>Vamos conversar</a>
      </header>

      <main id="conteudo" tabIndex={-1}>
        <section id="inicio" className="hero" data-ground="night">
          <div className="hero-copy">
            <h1>Menos gargalos. Mais clareza para crescer.</h1>
            <p className="lead">
              Sua operação depende de planilhas, tarefas manuais e decisões no escuro? A Northeia conecta estratégia,
              dados e tecnologia para entender o problema e colocar a solução em prática.
            </p>
            <div className="actions">
              <a href="#contato" className="btn">Conversar sobre meu negócio</a>
              <a href="#abordagem" className="link">Veja como podemos ajudar</a>
            </div>
          </div>
          <div className="hero-slot" data-compass-slot aria-hidden="true"><CompassGraphic className="compass-static" /></div>
        </section>

        <ScrollStory />

        <section id="atuacao" className="sheet" data-ground="paper">
          <Ruler />
          <div className="sheet-head">
            <h2 data-reveal>O que está travando o seu próximo passo?</h2>
            <p className="lead" data-reveal>Do diagnóstico à implementação, o trabalho parte do seu desafio. Estas são algumas das situações em que podemos ajudar.</p>
          </div>
          <div className="plates">
            {services.map((service) => (
              <article className="plate service" key={service.title}>
                <Mechanism kind={service.machine} />
                <h3>{service.title}</h3>
                <p>{service.text}</p>
                <p className="outcome">{service.outcome}</p>
              </article>
            ))}
          </div>
        </section>

        <section id="projetos" className="sheet" data-ground="paper">
          <Ruler />
          <div className="sheet-head">
            <h2 data-reveal>Conheça o trabalho na prática.</h2>
            <p className="lead" data-reveal>Projetos autorais do fundador da Northeia: conheça as aplicações, os desafios e as decisões de desenvolvimento.</p>
          </div>
          <div className="plates">
            {projects.map((project) => (
              <article className="plate" key={project.title}>
                <p className="kind">{project.kind}</p>
                <h3>{project.title}</h3>
                <p>{project.text}</p>
                <a href={project.href} target="_blank" rel="noopener noreferrer" className="link">{project.action}</a>
              </article>
            ))}
            <article id="quem-somos" className="plate plate-wide">
              <div>
                <p className="kind">Fundador da Northeia, Engenharia de Software</p>
                <h3>Gustavo Lucena</h3>
              </div>
              <div>
                <p>Minha experiência com vendas e gestão de loja aproxima o desenvolvimento dos desafios de uma operação. Trabalho com aplicações, APIs, integrações e dados.</p>
                <div className="actions">
                  <a href="https://gustav-stack.github.io/Portfolio/" target="_blank" rel="noopener noreferrer" className="link">Conheça minha trajetória</a>
                  <a href="#contato" className="link">Vamos falar do seu desafio</a>
                </div>
              </div>
            </article>
          </div>
        </section>

        <section id="metodo" className="sheet" data-ground="paper">
          <div className="sheet-head">
            <h2 data-reveal>Primeiro entender. Depois construir.</h2>
            <p className="lead" data-reveal>Alinhamos o problema, as prioridades e o escopo antes de começar a implementação. Você entende o que será feito e por quê.</p>
          </div>
          <div className="process">
            <Ruler />
            <ol>
              {processSteps.map(([title, text], index) => (
                <li className="process-step" key={title}>
                  <h3 className="step-name"><span>{index + 1}</span>{title}</h3>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="manifesto" className="sheet night" data-ground="night">
          <Ruler />
          <blockquote className="manifesto-quote"><Words text="“A ferramenta certa começa com uma boa compreensão do problema.”" /></blockquote>
          <dl className="principles" data-reveal>
            {principles.map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}
          </dl>
        </section>

        <section id="duvidas" className="sheet split" data-ground="paper">
          <Ruler />
          <div className="split-aside">
            <h2 data-reveal>Você não precisa ter todas as respostas.</h2>
            <p className="lead" data-reveal>Começamos pelo que você já sabe sobre o negócio. As perguntas certas fazem parte do nosso trabalho.</p>
          </div>
          <div className="faq">
            {questions.map(([question, answer]) => (
              <details key={question}>
                <summary>{question}</summary>
                <p>{answer}</p>
              </details>
            ))}
          </div>
        </section>

        <section id="contato" className="sheet split mint" data-ground="mint">
          <Ruler />
          <div>
            <h2 data-reveal>O que está impedindo seu negócio de avançar?</h2>
            <p className="lead" data-reveal>Conte o que acontece hoje e o que você gostaria de mudar. A primeira conversa serve para entender seu contexto e avaliar como podemos ajudar.</p>
            <ol className="next-steps">
              <li>Você compartilha o desafio e o momento da empresa.</li>
              <li>Conversamos para entender as necessidades e as prioridades.</li>
              <li>Se houver alinhamento, definimos um próximo passo com escopo claro.</li>
            </ol>
          </div>
          <div className="contact-form">
            <h3>Qual desafio trouxe você até aqui?</h3>
            <p>Não precisa preparar um briefing. Uma descrição do que você quer melhorar já é um começo.</p>
            <ContactForm />
          </div>
        </section>
      </main>

      <footer className="site-footer" data-ground="night">
        <div className="footer-text">
          <p className="footer-motto">Direção através da verdade.</p>
          <nav aria-label="Documentos legais">
            <a href="/politica-de-privacidade" className="link">Política de Privacidade</a>
            <a href="/termos-de-uso" className="link">Termos de Uso</a>
            <CookieSettingsButton className="link" />
          </nav>
          <p className="footer-note">© {new Date().getFullYear()} Northeia. Todos os direitos reservados.</p>
        </div>
        {/* The compass comes to rest here as the Northeia symbol. */}
        <a href="#inicio" className="footer-brand" aria-label="Northeia — voltar ao início">
          <span className="footer-slot" data-compass-slot><CompassGraphic className="compass-static" state="mark" /></span>
          <span className="brand-name">Northeia</span>
          <span className="footer-roots">Norte, Aletheia, Essência</span>
        </a>
      </footer>
    </div>
  )
}

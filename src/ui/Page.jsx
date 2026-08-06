import { useEffect, useRef } from 'react'
import { flight } from '../flight'
import { initSmoothScroll, smoothScrollTo } from '../smoothScroll'
import { CHAPTER_CENTER, CHAPTER_SIDE } from '../three/flightPath'
import { SUN, PLANETS } from '../data/planets'
import { CONTENT, ABOUT, TUTORS, CAREER } from '../data/content'
import { CareerBars } from './CareerBars'
import { PeopleSection } from './PeopleSection'
import { ZoomTransition, zoomZoneFor } from './ZoomTransition'
import { ContactSection } from './ContactSection'
import { useIsCompact } from '../useIsCompact'

// Largura da janela de cada capítulo, em fração da travessia (0–1). O Sol fica
// espremido entre a visão geral (t=0) e Aulas (t=1/6): uma janela do mesmo
// tamanho das outras sobraria por baixo de zero e brigaria com a de Aulas por
// mais tempo do que o necessário.
const CHAPTER_HALF_WIDTH = 0.075
const SOL_HALF_WIDTH = 0.05

const CHAPTERS = [
  {
    id: 'sol',
    name: SUN.name,
    subtitle: SUN.subtitle,
    glow: SUN.glow,
    blurb: `Aqui, você é a estrela do nosso sistema. ${CAREER.alunos} alunos já transformaram a carreira com o DevClub, com ${CAREER.empregabilidade} de empregabilidade e nota ${CAREER.nota} de avaliação — uma das escolas mais reconhecidas em transição de carreira para tecnologia no Brasil.`,
    bars: CAREER.faixas,
  },
  ...PLANETS.map((p) => ({
    id: p.id,
    name: p.name,
    subtitle: p.subtitle,
    glow: p.glow,
    blurb: CONTENT[p.id].intro,
  })),
]

// A rolagem dirige a travessia do sistema. O intervalo é a altura do hero menos
// uma tela: assim `travel` chega a 1 exatamente quando o conteúdo encosta na
// borda de baixo da viewport — a câmera termina de atravessar e só então a
// primeira seção começa a subir.
function useFlythrough() {
  const heroRef = useRef(null)

  useEffect(() => {
    let raf = 0

    const apply = () => {
      raf = 0
      const hero = heroRef.current
      if (!hero) return

      const span = Math.max(1, hero.offsetHeight - window.innerHeight)
      const p = Math.min(1, Math.max(0, window.scrollY / span))
      flight.travel = p

      // A instrução de scroll some bem cedo — antes mesmo da janela do
      // capítulo do Sol começar (~0,093), pra nunca sobrepor o texto da
      // Carreira quando ele entra em cena.
      document.documentElement.style.setProperty('--scene-fade', String(1 - Math.min(1, p / 0.07)))
      // Escurecimento leve no fim. O painel é translúcido e o universo
      // precisa continuar aparecendo — o contraste do texto vem do véu do
      // próprio painel, não de apagar a cena.
      flight.dim = Math.max(0, (p - 0.78) / 0.22) * 0.25

      // Um cartão por capítulo, com crossfade triangular nas bordas da janela.
      // Escrito como variável CSS (lida direto pelos cartões) e espelhado em
      // flight.chapterOpacity (lido pelo Planet/Sun no loop de render) — os
      // dois precisam do mesmo número, um em DOM e outro em WebGL.
      for (const id in CHAPTER_CENTER) {
        const center = CHAPTER_CENTER[id]
        const halfWidth = id === 'sol' ? SOL_HALF_WIDTH : CHAPTER_HALF_WIDTH
        const op = Math.max(0, 1 - Math.abs(p - center) / halfWidth)
        flight.chapterOpacity[id] = op
        document.documentElement.style.setProperty(`--chapter-${id}`, String(op))
      }
    }

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply)
    }

    apply()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    const detachWheel = initSmoothScroll()

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      detachWheel()
      flight.travel = 0
      flight.dim = 0
      flight.chapterOpacity = {}
      document.documentElement.style.setProperty('--scene-fade', '1')
    }
  }, [])

  // Rola até o momento em que aquele capítulo está em cena — não existe mais
  // um estado de "entrar no planeta": é sempre a mesma travessia, só que
  // revivida a partir de um ponto específico dela.
  const scrollToChapter = (id) => {
    const hero = heroRef.current
    if (!hero) return
    const span = Math.max(1, hero.offsetHeight - window.innerHeight)
    smoothScrollTo(CHAPTER_CENTER[id] * span)
  }

  return { heroRef, scrollToChapter }
}

// zoomZoneFor devolve {entryStart, exitStart, halfZone} — as telas 2 e 3
// só precisam de onde a própria entrada lateral começa (entryStart) e
// quanto de rolagem ela tem pra distribuir as peças (halfZone), daí o mapa
// pros nomes que PeopleSection/ContactSection esperam (zoomFrom/zoomSpan).
// No modo compacto (ZoomTransition vira rolagem normal, sem --zoom-progress)
// devolve vazio de propósito: zoomFrom undefined faz ZoomPiece cair de volta
// no Reveal comum, que é quem realmente anima a entrada nesse modo.
function zoomProps(index, total, compact) {
  if (compact) return {}
  const { entryStart, halfZone } = zoomZoneFor(index, total)
  return { zoomFrom: entryStart, zoomSpan: halfZone }
}

export function Page() {
  const { heroRef, scrollToChapter } = useFlythrough()
  const compact = useIsCompact()

  useEffect(() => {
    if (!import.meta.env.DEV) return
    window.devclub = { go: scrollToChapter, top: () => smoothScrollTo(0) }
    return () => {
      delete window.devclub
    }
  }, [scrollToChapter])

  return (
    <div className="page">
      <div className="page__hero" ref={heroRef}>
        <div className="chapters">
          {CHAPTERS.map((c) => (
            <div
              key={c.id}
              className={`chapter chapter--${CHAPTER_SIDE[c.id]}`}
              style={{ '--glow': c.glow, opacity: `var(--chapter-${c.id}, 0)` }}
            >
              <span className="chapter__kicker">{c.subtitle}</span>
              <h2>{c.name}</h2>
              <p>{c.blurb}</p>
              {c.bars && <CareerBars faixas={c.bars} />}
            </div>
          ))}
        </div>
      </div>

      <div className="page__body" id="conteudo">
        <ZoomTransition
          screens={[
            {
              key: 'sobre',
              content: (
                <PeopleSection
                  title="Sobre nós"
                  hint="quem já passou pelo DevClub"
                  intro={ABOUT.intro}
                  people={ABOUT.testimonials}
                  first
                />
              ),
            },
            {
              key: 'tutores',
              content: (
                <PeopleSection
                  title="Nossos tutores"
                  hint="quem te acompanha na jornada"
                  intro={TUTORS.intro}
                  people={TUTORS.people}
                  {...zoomProps(1, 3, compact)}
                />
              ),
            },
            {
              key: 'contato',
              content: <ContactSection {...zoomProps(2, 3, compact)} />,
            },
          ]}
        />

        <footer className="page__footer">
          <span>Sistema DevClub · projeto de estudo</span>
          <button className="link-btn" onClick={() => smoothScrollTo(0)}>
            ↑ voltar ao início
          </button>
        </footer>
      </div>
    </div>
  )
}

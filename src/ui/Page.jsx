import { useEffect, useRef } from 'react'
import { flight } from '../flight'
import { initSmoothScroll, smoothScrollTo } from '../smoothScroll'
import { CHAPTER_CENTER, CHAPTER_SIDE } from '../three/flightPath'
import { SUN, PLANETS, BODIES } from '../data/planets'
import { CONTENT, CHAPTER_TAGS, UPDATES, CAREER } from '../data/content'
import { PlanetTopicTitle } from './PlanetTopicTitle'

const DESTAQUES = CONTENT.aulas.items.filter((i) => i.progress > 0 && i.progress < 100).slice(0, 3)
const SEMANA = CONTENT.agenda.items.slice(0, 3)
const VAGAS = CONTENT.vagas.items.slice(0, 3)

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
    blurb: `${CAREER.alunos} alunos já transformaram a carreira com o DevClub, com ${CAREER.empregabilidade} de empregabilidade e nota ${CAREER.nota} de avaliação. Salários que vão de ${CAREER.faixas[0].faixa} no início a ${CAREER.faixas[2].faixa} no nível sênior.`,
  },
  ...PLANETS.map((p) => ({
    id: p.id,
    name: p.name,
    subtitle: p.subtitle,
    glow: p.glow,
    blurb: CONTENT[p.id].intro,
    tags: CHAPTER_TAGS[p.id],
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

      // Os rótulos somem cedo: durante o mergulho eles ficariam gigantes e
      // passando raspando pela câmera.
      document.documentElement.style.setProperty('--scene-fade', String(1 - Math.min(1, p / 0.25)))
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

export function Page() {
  const { heroRef, scrollToChapter } = useFlythrough()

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
              {c.tags && (
                <div className="chapter__tags">
                  {c.tags.map((t) => (
                    <PlanetTopicTitle key={t} chapterId={c.id} color={c.glow} side={CHAPTER_SIDE[c.id]}>
                      {t}
                    </PlanetTopicTitle>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="page__body" id="conteudo">
        <section className="block block--first">
          <header className="block__head">
            <h2>Atualizações do sistema</h2>
            <span className="block__hint">o que mudou nas últimas semanas</span>
          </header>
          <ul className="changelog">
            {UPDATES.map((u) => (
              <li key={u.title}>
                <span className="changelog__date">{u.date}</span>
                <span className="changelog__body">
                  <strong>{u.title}</strong>
                  <span className="changelog__desc">{u.desc}</span>
                </span>
                <span className={`tag tag--${u.tone}`}>{u.tag}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="block">
          <header className="block__head">
            <h2>Próximos eventos</h2>
            <button className="link-btn" onClick={() => scrollToChapter('agenda')}>
              Reviver Agenda →
            </button>
          </header>
          <ul className="rows">
            {SEMANA.map((item) => (
              <li key={item.title}>
                <button onClick={() => scrollToChapter('agenda')}>
                  <span className="rows__when">{item.meta}</span>
                  <span className="rows__text">
                    <strong>{item.title}</strong>
                    <span className="rows__desc">{item.desc}</span>
                  </span>
                  {item.tag && <span className="tag tag--agenda">{item.tag}</span>}
                </button>
              </li>
            ))}
          </ul>
        </section>

        <section className="block">
          <header className="block__head">
            <h2>Continue de onde parou</h2>
            <button className="link-btn" onClick={() => scrollToChapter('aulas')}>
              Reviver Aulas →
            </button>
          </header>
          <div className="cards">
            {DESTAQUES.map((item) => (
              <button key={item.title} className="card" onClick={() => scrollToChapter('aulas')}>
                <span className="card__meta">{item.meta}</span>
                <strong>{item.title}</strong>
                <p>{item.desc}</p>
                <div className="card__progress">
                  <div className="card__track">
                    <div style={{ width: `${item.progress}%` }} />
                  </div>
                  <span>{item.progress}%</span>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section className="block">
          <header className="block__head">
            <h2>Vagas em destaque</h2>
            <button className="link-btn" onClick={() => scrollToChapter('vagas')}>
              Reviver Vagas →
            </button>
          </header>
          <div className="cards">
            {VAGAS.map((item) => (
              <button key={item.title} className="card card--vagas" onClick={() => scrollToChapter('vagas')}>
                <span className="card__meta">{item.meta}</span>
                <strong>{item.title}</strong>
                <p>{item.desc}</p>
              </button>
            ))}
          </div>
        </section>

        <section className="block">
          <header className="block__head">
            <h2>Destinos</h2>
            <span className="block__hint">role até o capítulo direto daqui</span>
          </header>
          <div className="destinos">
            {BODIES.map((b) => (
              <button
                key={b.id}
                className="destino"
                style={{ '--glow': b.glow }}
                onClick={() => scrollToChapter(b.id)}
              >
                <span className="destino__dot" />
                <strong>{b.name}</strong>
                <span>{b.subtitle}</span>
              </button>
            ))}
          </div>
        </section>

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

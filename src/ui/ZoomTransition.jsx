import { useEffect, useRef } from 'react'
import { flight } from '../flight'
import { useIsCompact } from '../useIsCompact'

// Fronteiras de entrada/saída de uma tela dentro do progresso 0–1 do palco
// inteiro — pura função de (índice, total), sem medir nada: quem monta o
// conteúdo de cada tela (Page.jsx) usa isto pra saber onde a própria entrada
// lateral de suas peças deve começar (zoomFrom/zoomSpan), e o palco usa pra
// calcular o zoom/opacidade da camada. As sentinelas -1/2 (fora de [0,1])
// fazem a primeira tela nunca "entrar" (já começa pronta) e a última nunca
// "sair" (fica assentada até o fim).
export function zoomZoneFor(index, total) {
  const zoneWidth = 1 / Math.max(1, total - 1)
  const halfZone = zoneWidth / 2
  return {
    entryStart: index > 0 ? (index - 1) * zoneWidth + halfZone : -1,
    exitStart: index < total - 1 ? index * zoneWidth : 2,
    halfZone,
  }
}

// Encadeia N telas com "zoom através" entre cada par vizinho: a de trás
// cresce e esmaece (como se a rolagem passasse por dentro dela e ela ficasse
// pra trás); a da frente cresce de pequena até o tamanho normal, como se
// estivesse esperando atrás e viesse pra frente. Todas ficam sobrepostas na
// mesma célula (CSS grid), presas à viewport via `position: sticky` — a
// altura do palco (100vh presos + 200vh de rolagem por transição) é quem dá
// a distância de rolagem.
//
// `screens`: lista de `{ key, content }`, onde `content` é o elemento já
// pronto (Page.jsx usa `zoomZoneFor` pra passar zoomFrom/zoomSpan certos pra
// cada um antes de montar essa lista).
export function ZoomTransition({ screens }) {
  const stageRef = useRef(null)
  const n = screens.length
  // No celular o palco preso (sticky, 100vh, overflow:hidden) não serve: as
  // 3 telas empilham colunas e facilmente passam de 1900px de conteúdo
  // contra ~800px de viewport — mais da metade ficaria cortada pra sempre,
  // sem como rolar até lá dentro daquela janela presa. Abaixo do limiar, o
  // "zoom através" vira rolagem comum: cada tela no fluxo normal, uma
  // embaixo da outra, sem prender nem escalar nada.
  const compact = useIsCompact()

  useEffect(() => {
    if (compact) return

    let raf = 0

    const apply = () => {
      raf = 0
      const el = stageRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const docTop = rect.top + window.scrollY
      const total = Math.max(1, el.offsetHeight - window.innerHeight)
      const scrolled = -rect.top
      const p = Math.min(1, Math.max(0, scrolled / total))
      el.style.setProperty('--zoom-progress', String(p))
      flight.zoomZone = { top: docTop, bottom: docTop + el.offsetHeight }
    }

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(apply)
    }

    apply()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      flight.zoomZone = null
    }
  }, [compact])

  if (compact) {
    // Classe própria (não `zoom-stage`) de propósito: assim ela continua
    // batendo no seletor `.page__body > *:not(.zoom-stage)` e herda o
    // max-width/padding padrão do painel em vez de precisar duplicá-los.
    return (
      <div className="zoom-stage-flat">
        {screens.map((screen, i) => (
          <div key={screen.key ?? i} className="zoom-stage-flat__item">
            {screen.content}
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="zoom-stage" ref={stageRef} style={{ height: `${100 + (n - 1) * 200}vh` }}>
      <div className="zoom-stage__sticky">
        {screens.map((screen, i) => {
          const { entryStart, exitStart, halfZone } = zoomZoneFor(i, n)
          return (
            <div
              key={screen.key ?? i}
              className="zoom-stage__layer"
              style={{
                '--entry-start': entryStart,
                '--exit-start': exitStart,
                '--half-zone': halfZone,
              }}
            >
              {screen.content}
            </div>
          )
        })}
      </div>
    </div>
  )
}

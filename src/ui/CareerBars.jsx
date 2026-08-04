import { useEffect, useRef, useState } from 'react'
import { flight } from '../flight'

// Comprimento de cada barra em relação à faixa seguinte — não é a olho: júnior
// e pleno ficam proporcionais ao teto de cada faixa (6k e 12k), sênior fecha
// em 100% por ser uma faixa aberta ("+"), sem teto pra comparar.
const WIDTHS = [38, 68, 100]

// IntersectionObserver não serve aqui: os capítulos ficam todos empilhados
// na mesma célula de um grid `position: fixed` (Page.jsx), então tecnicamente
// nunca "saem" da viewport — só a opacidade muda com a rolagem. Por isso o
// gatilho é o mesmo sinal que já decide a opacidade do cartão
// (flight.chapterOpacity), só que checado uma vez e travado — as barras
// sobem quando o capítulo entra em foco de verdade e não descem se ele sair.
function useChapterReveal(chapterId, threshold = 0.5) {
  const [active, setActive] = useState(false)
  const activeRef = useRef(false)

  useEffect(() => {
    if (activeRef.current) return
    let raf

    const check = () => {
      if ((flight.chapterOpacity[chapterId] ?? 0) >= threshold) {
        activeRef.current = true
        setActive(true)
        return
      }
      raf = requestAnimationFrame(check)
    }

    raf = requestAnimationFrame(check)
    return () => cancelAnimationFrame(raf)
  }, [chapterId, threshold])

  return active
}

function CareerBar({ nivel, faixa, width, delay, active }) {
  return (
    <div className="career-bar">
      <span className="career-bar__label">{nivel}</span>
      <div className="career-bar__track">
        <div
          className="career-bar__fill"
          style={{ width: active ? `${width}%` : '0%', transitionDelay: `${delay}ms` }}
        >
          <span className="career-bar__value">{faixa}</span>
        </div>
      </div>
    </div>
  )
}

export function CareerBars({ faixas, chapterId = 'sol' }) {
  const active = useChapterReveal(chapterId)

  return (
    <div className="career-bars">
      {faixas.map((f, i) => (
        <CareerBar key={f.nivel} nivel={f.nivel} faixa={f.faixa} width={WIDTHS[i] ?? 100} delay={i * 150} active={active} />
      ))}
    </div>
  )
}

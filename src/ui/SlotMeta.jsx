import { useEffect, useRef, useState } from 'react'

const DIGITS = '0123456789'.split('')

// Uma casa do "caça-níquel": uma fita com 0-9 e mais uma cópia do dígito
// final no fim. Em repouso mostra o zero (topo da fita); ativa, translada a
// fita inteira pra cima até essa cópia extra — como o deslocamento é sempre
// de 10 casas (0-9 são dez dígitos), não precisa calcular a distância por
// dígito, é a mesma em qualquer casa.
function SlotDigit({ digit, active, delay }) {
  return (
    <span className="slot-digit">
      <span className="slot-digit__strip" data-active={active} style={{ transitionDelay: `${delay}ms` }}>
        {DIGITS.map((d) => (
          <span key={d}>{d}</span>
        ))}
        <span>{digit}</span>
      </span>
    </span>
  )
}

// Separa os números do resto do texto (ex.: "12 aulas · 3h20" → "12", " aulas
// · ", "3", "h", "20") e só as casas numéricas viram rolinho — o texto ao
// redor fica estático. Dispara uma vez, quando o elemento entra na tela.
export function SlotMeta({ children, className = '' }) {
  const ref = useRef(null)
  const [active, setActive] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || active) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true)
          io.disconnect()
        }
      },
      { threshold: 0.4 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [active])

  const parts = String(children).split(/(\d+)/)
  let digitIndex = 0

  return (
    <span ref={ref} className={`slot-meta ${className}`.trim()}>
      {parts.map((part, i) =>
        /^\d+$/.test(part) ? (
          <span key={i} className="slot-meta__num">
            {part.split('').map((d, j) => {
              const idx = digitIndex++
              return <SlotDigit key={j} digit={d} active={active} delay={idx * 45} />
            })}
          </span>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </span>
  )
}

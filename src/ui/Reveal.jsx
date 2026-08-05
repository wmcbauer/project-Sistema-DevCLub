import { useEffect, useRef, useState } from 'react'

// Revela o filho com um leve deslize lateral na primeira vez que ele entra
// na tela — dispara uma vez só (mesmo padrão do SlotMeta: IntersectionObserver
// que se desconecta depois do primeiro gatilho) e não volta a esconder se o
// elemento sair de vista de novo, então rolar pra cima e pra baixo não fica
// piscando. `side` decide de que lado ele "entra" — a seção de depoimentos
// alterna left/right por card pra dar a sensação de vir "pelas laterais".
export function Reveal({ children, side = 'left', delay = 0, className = '' }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || visible) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true)
          io.disconnect()
        }
      },
      { threshold: 0.2 }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [visible])

  return (
    <div
      ref={ref}
      className={`reveal reveal--${side} ${visible ? 'reveal--visible' : ''} ${className}`.trim()}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  )
}

import { useEffect } from 'react'
import { useTechModal } from '../store'
import { TECH_ICONS } from '../three/PlanetIcons'

// Janela leve que explica a tecnologia por trás do badge clicado no planeta
// Tecnologias (PlanetIcons.jsx). Vive fora do Canvas — é DOM comum, então
// z-index/centralização/backdrop funcionam do jeito normal, sem as
// complicações de posicionar algo assim dentro do espaço 3D.
export function TechModal() {
  const activeTech = useTechModal((s) => s.activeTech)
  const closeTech = useTechModal((s) => s.closeTech)

  useEffect(() => {
    if (!activeTech) return
    const onKey = (e) => {
      if (e.key === 'Escape') closeTech()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeTech, closeTech])

  if (!activeTech) return null
  const tech = TECH_ICONS[activeTech]
  if (!tech) return null

  return (
    <div className="tech-modal-backdrop" onClick={closeTech}>
      <div
        className="tech-modal"
        style={{ '--tic-color': tech.color, '--tic-glow': tech.glow }}
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" className="tech-modal__close" onClick={closeTech} aria-label="Fechar">
          ×
        </button>
        <div className="tech-modal__icon">{tech.icon}</div>
        <h3>{tech.label}</h3>
        <p>{tech.desc}</p>
      </div>
    </div>
  )
}

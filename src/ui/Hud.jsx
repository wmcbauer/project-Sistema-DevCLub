import { useApp } from '../store'

export function Hud() {
  const phase = useApp((s) => s.phase)
  if (phase !== 'system') return null

  return (
    <div className="hud">
      <div className="brand">
        <img src="/logo-devclub.png" alt="" />
        <div>
          <strong>Sistema DevClub</strong>
          <span>role para navegar</span>
        </div>
      </div>

      <div className="scroll-cue">
        <span>utilize o scroll para interagir e conhecer o sistema</span>
        <span className="scroll-cue__chev" aria-hidden="true">
          ⌄
        </span>
      </div>
    </div>
  )
}

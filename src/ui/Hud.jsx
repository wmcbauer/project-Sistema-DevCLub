import { useApp } from '../store'

export function Hud() {
  const phase = useApp((s) => s.phase)
  // Monta já na transição (não só quando phase vira 'system'): o fade-in
  // dele precisa correr no mesmo compasso da tela clareando, senão ele só
  // aparece pronto — sem gradual nenhum — no instante em que a introdução
  // some. Ver .hud no index.css pro tempo exato.
  if (phase === 'intro') return null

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
        <span className="scroll-cue__text">utilize o scroll para interagir e conhecer o sistema</span>
        <span className="scroll-cue__chev" aria-hidden="true">
          ⌄
        </span>
      </div>
    </div>
  )
}

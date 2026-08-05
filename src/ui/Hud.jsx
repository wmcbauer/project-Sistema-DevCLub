import { useApp } from '../store'
import { CONTACT } from '../data/content'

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
        <div className="brand__top">
          <img src="/assets/logo-devclub.png" alt="" />
          <strong>Sistema DevClub</strong>
        </div>
        <a className="brand__cta" href={CONTACT.whatsapp} target="_blank" rel="noreferrer">
          Matricule-se já
        </a>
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

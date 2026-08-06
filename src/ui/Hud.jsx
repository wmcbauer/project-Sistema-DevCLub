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
        {/* Duas frases, uma escondida por vez via CSS (index.css) — no toque
            não existe "scroll" no sentido de rodinha de mouse, o gesto é
            arrastar o dedo pra baixo, então o texto muda junto com o
            breakpoint em vez de descrever uma ação que não existe ali. */}
        <span className="scroll-cue__text scroll-cue__text--desktop">utilize o scroll para interagir e conhecer o sistema</span>
        <span className="scroll-cue__text scroll-cue__text--mobile">arraste para baixo para interagir com o sistema</span>
        <span className="scroll-cue__chev" aria-hidden="true">
          ⌄
        </span>
      </div>
    </div>
  )
}

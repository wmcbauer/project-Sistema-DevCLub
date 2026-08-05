import { Reveal } from './Reveal'

// Entrada lateral de uma peça de conteúdo: presa a --zoom-progress do palco
// de zoom quando `zoomAt` é dado (a seção vive sticky dentro de um
// ZoomTransition, onde o IntersectionObserver do Reveal normal dispararia
// cedo demais — ver PeopleSection.jsx), ou o Reveal comum caso contrário.
// Compartilhada entre PeopleSection e ContactSection pra não duplicar essa
// escolha em cada seção que vive dentro do palco de zoom.
export function ZoomPiece({ reveal = true, side = 'left', delay = 0, zoomAt, zoomWidth, children }) {
  if (zoomAt != null) {
    return (
      <div
        className="zoom-reveal"
        style={{ '--reveal-at': zoomAt, '--reveal-width': zoomWidth, '--reveal-dir': side === 'left' ? -1 : 1 }}
      >
        {children}
      </div>
    )
  }
  return reveal ? (
    <Reveal side={side} delay={delay}>
      {children}
    </Reveal>
  ) : (
    children
  )
}

// Distribui `count` peças em pontos crescentes dentro de [zoomFrom, zoomFrom
// + zoomSpan] (a janela de entrada da tela, vinda de zoomZoneFor em
// ZoomTransition.jsx) — 85% da janela pras peças, o resto de folga pra
// garantir que a última termine de entrar antes da tela trocar de fase.
export function zoomSteps(zoomFrom, zoomSpan, count) {
  if (zoomFrom == null) return { at: () => null, width: undefined }
  const step = (zoomSpan * 0.85) / count
  return { at: (i) => zoomFrom + step * i, width: step * 1.3 }
}

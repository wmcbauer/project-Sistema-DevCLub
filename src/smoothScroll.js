// Rolagem suavizada: a roda do mouse não move mais o documento diretamente —
// ela empurra um alvo, e um laço por rAF desliza até lá. Duas coisas saem
// disso: cada giro da roda avança menos (WHEEL_FACTOR reduz o delta bruto) e o
// movimento vira um deslize em vez de um salto (EASE fecha uma fração da
// distância a cada quadro, não tudo de uma vez).
//
// `smoothScrollTo` é a mesma rota usada pelos botões "reviver capítulo" e
// "voltar ao início": se cada fonte de rolagem chamasse `window.scrollTo`
// separadamente, uma rolagem no meio de um clique-para-rolar competiria pela
// mesma posição e o resultado tremeria.
import { flight } from './flight'

const EASE = 0.09
const WHEEL_FACTOR = 0.28
// Dentro do palco de zoom (Sobre nós / Nossos tutores / Ainda tem dúvidas),
// cada uma das três telas ocupa bastante altura de rolagem — sem um empurrão
// extra, um giro normal do mouse mal tira a transição do lugar. 1.7× deixa a
// travessia mais ágil lá dentro sem acelerar o resto da página.
const ZOOM_WHEEL_BOOST = 1.7
const SNAP_EPSILON = 0.4

let current = 0
let target = 0
let ticking = false
let detachWheel = null

function maxScroll() {
  return Math.max(0, document.documentElement.scrollHeight - window.innerHeight)
}

function clamp(y) {
  return Math.min(maxScroll(), Math.max(0, y))
}

function tick() {
  current += (target - current) * EASE
  if (Math.abs(target - current) < SNAP_EPSILON) {
    current = target
    window.scrollTo(0, current)
    ticking = false
    return
  }
  window.scrollTo(0, current)
  requestAnimationFrame(tick)
}

function ensureTicking() {
  if (!ticking) {
    ticking = true
    requestAnimationFrame(tick)
  }
}

export function smoothScrollTo(y) {
  target = clamp(y)
  ensureTicking()
}

if (import.meta.env.DEV) {
  window.__smoothScroll = () => ({ current, target, ticking })
}

export function initSmoothScroll() {
  current = window.scrollY
  target = current

  const onWheel = (e) => {
    e.preventDefault()
    // Só resincroniza com a posição real quando não estamos no meio do nosso
    // próprio deslize — durante o deslize, o alvo já é a fonte da verdade.
    if (!ticking) {
      current = window.scrollY
      target = current
    }
    const zone = flight.zoomZone
    const inZoom = zone && target >= zone.top && target <= zone.bottom
    target = clamp(target + e.deltaY * WHEEL_FACTOR * (inZoom ? ZOOM_WHEEL_BOOST : 1))
    ensureTicking()
  }

  window.addEventListener('wheel', onWheel, { passive: false })
  detachWheel = () => window.removeEventListener('wheel', onWheel)
  return () => {
    detachWheel?.()
    detachWheel = null
    ticking = false
  }
}

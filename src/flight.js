import * as THREE from 'three'

// Estado de animação lido/escrito a cada frame. Fica fora do React de propósito:
// atualizar isso via setState causaria re-render a 60fps.
export const flight = {
  warp: 0,
  warpTarget: 0,
  timeScale: 1,
  timeScaleTarget: 1,
  // 0 = cena limpa, 1 = cena apagada. Vem da rolagem da página do menu.
  dim: 0,
  // 0 = parado na visão geral, 1 = já atravessou o sistema. Também da rolagem.
  travel: 0,
  // Enquanto true, os planetas param de orbitar e se alinham ao trajeto da
  // travessia — sem isso, a rota (calculada uma vez, fixa) e os corpos (que
  // orbitam livremente) se descolariam a cada rolagem.
  locked: false,
  // Azimute do sistema no instante em que a rolagem começou. Fica congelado
  // enquanto `locked`; é o que faz o trajeto e os planetas girarem juntos.
  travelAzimuth: 0,
  // Quanto cada planeta está "em cena" no momento (0–1), por id. Alimenta o
  // realce do próprio planeta em sincronia com o cartão flutuante dele.
  chapterOpacity: {},
  // Incrementado a cada "aproximação" disparada (ver pulseApproach) — o
  // CameraRig compara com o último valor visto pra saber quando empurrar a
  // câmera pra trás e deixar o lerp de sempre trazê-la de volta devagar.
  approachToken: 0,
  // Limites (em px de documento) do palco de zoom (ZoomTransition.jsx) —
  // registrados a cada frame por quem o mede. smoothScroll.js lê isto pra
  // rolar um pouco mais rápido especificamente dentro dessa faixa: as três
  // telas (Sobre nós / Nossos tutores / Ainda tem dúvidas) ficam presas por
  // bastante altura de rolagem, e sem o empurrão extra cada giro do mouse
  // avançaria pouco lá dentro.
  zoomZone: null,
}

// Passo de simulação único. Sem o teto, um frame longo (aba em segundo plano,
// engasgo de GC) avança a órbita muito mais que a interpolação da câmera, e ela
// perde o planeta de vista. Todo useFrame usa isto.
export function step(delta) {
  return delta < 0.05 ? delta : 0.05
}

export const worldPositions = {
  sol: new THREE.Vector3(0, 0, 0),
}

if (import.meta.env.DEV) {
  window.__flight = flight
  window.__world = worldPositions
}

let pulseTimer = null

export function pulseWarp(strength = 1, hold = 460) {
  flight.warpTarget = strength
  clearTimeout(pulseTimer)
  pulseTimer = setTimeout(() => {
    flight.warpTarget = 0
  }, hold)
}

// Câmera na visão geral: some pra bem longe e volta devagar. Usado quando o
// sistema aparece depois da abertura do cubo — sem isso a câmera já teria
// convergido na posição de repouso muito antes da tela escurecer.
export function pulseApproach() {
  flight.approachToken += 1
}

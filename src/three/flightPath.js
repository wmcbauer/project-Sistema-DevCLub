import * as THREE from 'three'
import { PLANETS, SUN } from '../data/planets'

export const OVERVIEW_R = 63
export const OVERVIEW_Y = 32

// Ângulo/raio/altura do passo pelo Sol. Ao contrário dos planetas — que têm
// uma órbita própria para ancorar o deslocamento angular — o Sol está sempre
// na origem, então esse ponto é escolhido direto: um pouco além do início, na
// direção de Aulas, perto o bastante para preencher o quadro sem entrar na
// coroa. Sem este ponto a curva só ia diminuindo de raio a caminho de Aulas,
// sem nunca chegar de fato perto do Sol — o card da Carreira acendia sem o
// corpo correspondente estar em quadro.
const SUN_THETA = 0.32
const SUN_R = SUN.radius * 3
const SUN_Y = SUN_R * 0.55

// Deslocamento angular só da câmera (não do planeta): sem ele, o waypoint cairia
// bem em cima do centro do corpo. O planeta trava no ângulo puro; a câmera passa
// ao lado, "à frente" no sentido da espiral. Proporcional ao alcance de cada
// corpo (raio, ou o anel quando ele é maior) — um ângulo fixo, aplicado a
// órbitas de 11 a 37 unidades, tinha dado certo por acaso num raio pequeno e
// deixado a câmera longe demais nos outros: 16 unidades de altura ao lado de
// um planeta de raio 1,55 é o planeta virar um ponto perdido na cena.
function clearanceFor(p) {
  return Math.max(p.radius, p.rings?.outer ?? 0) * 2.8
}

// Waypoints num referencial local que só é rotacionado em tempo real pelo
// azimute congelado (flight.travelAzimuth) — a curva em si nunca muda. O ponto
// 0 replica a órbita ociosa da câmera (r=63, ângulo=0, y=32): a travessia
// começa exatamente onde a câmera já estava parada, sem salto. O ponto 1 é o
// passo pelo Sol. Os pontos 2-6 ficam no raio orbital de cada planeta, em
// ordem crescente de distância — a mesma ordem de Aulas a Suporte usada no
// resto do site. O último ponto extrapola a espiral para além de Suporte,
// como saída.
function buildFlythrough() {
  const pts = [
    new THREE.Vector3(0, OVERVIEW_Y, OVERVIEW_R),
    new THREE.Vector3(SUN_R * Math.sin(SUN_THETA), SUN_Y, SUN_R * Math.cos(SUN_THETA)),
  ]

  for (const p of PLANETS) {
    const reach = clearanceFor(p)
    const theta = p.flyTheta + reach / p.orbit
    pts.push(new THREE.Vector3(p.orbit * Math.sin(theta), reach * 0.6, p.orbit * Math.cos(theta)))
  }

  const last = PLANETS[PLANETS.length - 1]
  const exitTheta = last.flyTheta + 0.5
  pts.push(new THREE.Vector3(50 * Math.sin(exitTheta), -12, 50 * Math.cos(exitTheta)))

  return new THREE.CatmullRomCurve3(pts)
}

// Trajeto único, compartilhado entre a câmera (CameraRig, que amostra a
// posição a cada frame) e o painel (Page, que precisa saber EM QUE PONTO da
// rolagem a câmera passa perto de cada corpo, para os cartões acenderem no
// momento certo). Duas cópias da mesma curva teriam sido exatamente o bug que
// motivou este arquivo: o card do Sol acendia num t escolhido a olho, sem
// relação com onde a câmera de fato passava perto dele.
export const FLYTHROUGH = buildFlythrough()

// A curva tem início + Sol + um ponto por planeta + saída: PLANETS.length+3
// pontos, logo PLANETS.length+2 segmentos. t=i/SEGMENTS cai exatamente num
// ponto de controle — Sol é o primeiro (índice 1), depois Aulas a Suporte em
// ordem (índices 2 em diante).
const SEGMENTS = PLANETS.length + 2

export const CHAPTER_CENTER = {
  sol: 1 / SEGMENTS,
  ...Object.fromEntries(PLANETS.map((p, i) => [p.id, (i + 2) / SEGMENTS])),
}

// Lado da tela onde o texto de cada capítulo mora — alterna a cada corpo para
// não empilhar sempre o mesmo lado. O planeta vai para o lado oposto (o
// CameraRig lê este mesmo mapa para desviar a mira), então os dois nunca
// competem pelo centro da tela.
const CHAPTER_ORDER = ['sol', ...PLANETS.map((p) => p.id)]

export const CHAPTER_SIDE = Object.fromEntries(
  CHAPTER_ORDER.map((id, i) => [id, i % 2 === 0 ? 'left' : 'right'])
)

if (import.meta.env.DEV) {
  window.__chapterCenter = CHAPTER_CENTER
}

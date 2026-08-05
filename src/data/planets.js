export const SUN = {
  id: 'sol',
  name: 'Carreira',
  subtitle: 'Estrela da transformação',
  radius: 3.4,
  base: '#ffd23f',
  dark: '#f0a01b',
  light: '#fff6b0',
  glow: '#ffb52e',
  corona: '#ff7a1e',
  // Referência: laranja dominante, núcleo branco-quente e borda acesa — nada de
  // limbo apagado. Valores acima de 1 são de propósito: é o que o bloom pega.
  star: {
    deep: [1.3, 0.28, 0.04],
    mid: [1.9, 0.62, 0.1],
    core: [2.5, 1.25, 0.28],
    flare: [3.2, 2.4, 1.1],
    scale: 4.6,
    limb: 0.18,
    edge: 1.1,
    contrast: 1.9,
  },
  seed: 7,
}

export const PLANETS = [
  {
    id: 'aulas',
    name: 'Aulas',
    subtitle: 'Planeta do conhecimento',
    radius: 1.55,
    orbit: 11,
    // Ângulo do trajeto de travessia — não tem relação com a órbita livre
    // (offset/speed): quando a rolagem trava os planetas, é para cá que este
    // aqui se alinha, coincidindo com o ponto da curva da câmera (CameraRig
    // deriva a altura do waypoint a partir do raio, não daqui).
    flyTheta: 0.55,
    speed: 0.22,
    offset: 0.4,
    tilt: 0.05,
    spin: 0.14,
    base: '#3ddc57',
    dark: '#1f8f3a',
    light: '#a7f7bd',
    glow: '#5cff8a',
    // Referência: mundo dourado sem atmosfera — superfície pitada em ocre com
    // uma cratera de raios. Corpo airless, então a borda quase não acende.
    palette: ['#3f2e15', '#82612a', '#c5a256', '#f0e5c8'],
    surface: {
      scale: 4.2,
      ridged: 0.9,
      relief: 0.05,
      contrast: 1.12,
      desat: 0.1,
      rimPower: 3.6,
      rimStrength: 0.3,
      // A seção continua verde no HUD; só a atmosfera segue a foto.
      rimColor: '#d8c48a',
      ray: 0.85,
      rayColor: '#f4ecda',
      rayDir: [0.3, -0.2, 0.93],
      rayCore: 0.05,
      rayReach: 0.6,
      rayCount: 13,
    },
    seed: 11,
  },
  {
    id: 'tecnologias',
    name: 'Tecnologias',
    subtitle: 'Forja das tecnologias',
    radius: 1.35,
    orbit: 17.2,
    flyTheta: 1.15,
    speed: 0.16,
    offset: 2.1,
    tilt: -0.09,
    spin: 0.2,
    base: '#ff9f2e',
    dark: '#cf6414',
    light: '#ffdca0',
    glow: '#ffb457',
    // Referência: Marte — ferrugem, manchas escuras e o cânion cortando o
    // equador. O "spot" aqui é o cânion: elipse fina, comprida e rebaixada.
    palette: ['#3a1408', '#8f3a1c', '#c96b3c', '#e8b48a'],
    surface: {
      // Superfície suavizada: menos cristas (o ruído volta a puxar para o fBm
      // arredondado), relevo mais raso e feições mais largas. Não zerado —
      // ainda sobra variação sob a luz rasante do terminador.
      scale: 2.7,
      ridged: 0.45,
      relief: 0.022,
      contrast: 1.32,
      desat: 0.14,
      rimPower: 3,
      rimStrength: 1.1,
      spot: 0.9,
      spotLevel: 0.12,
      spotColor: '#4a1d0e',
      spotLat: -0.06,
      spotLon: 0.6,
      spotW: 1.5,
      spotH: 0.07,
    },
    moons: [
      { radius: 0.2, distance: 3.2, speed: 1.1, wobble: 0.35 },
      { radius: 0.14, distance: 4.6, speed: 0.7, phase: 2.4, wobble: -0.25 },
    ],
    seed: 23,
    // Badges de tecnologia flutuando nos cantos — ver PlanetIcons.jsx.
    icons: ['react', 'node', 'js', 'mobile', 'ia'],
  },
  {
    id: 'comunidade',
    name: 'Comunidade',
    subtitle: 'Mundo oceânico',
    radius: 1.95,
    orbit: 23.6,
    flyTheta: 1.75,
    speed: 0.115,
    offset: 4.0,
    tilt: 0.13,
    spin: 0.1,
    base: '#3aa0ff',
    dark: '#1d5fbe',
    light: '#a9dcff',
    glow: '#6fc4ff',
    // Referência: Terra — oceano quase preto, continentes em caqui e oliva,
    // e o crescente azul fino da atmosfera na borda iluminada.
    palette: ['#08243d', '#5f6438', '#a4996a', '#e0dcc6'],
    surface: {
      scale: 2.3,
      ridged: 0.4,
      relief: 0.032,
      contrast: 1.6,
      ocean: 0.56,
      specular: 0.75,
      desat: 0.12,
      rimPower: 3,
      rimStrength: 1.3,
    },
    seed: 31,
    moons: [{ radius: 0.42, distance: 3.6, speed: 0.9, wobble: 0.5 }],
  },
  {
    id: 'vagas',
    name: 'Vagas',
    subtitle: 'Coloso dos anéis',
    radius: 1.7,
    orbit: 30.2,
    flyTheta: 2.35,
    speed: 0.085,
    offset: 5.6,
    tilt: -0.16,
    spin: 0.12,
    base: '#a45cff',
    dark: '#6524c9',
    light: '#e0c2ff',
    glow: '#c58bff',
    // Referência: Saturno — faixas finas e macias em rosa-creme, vórtice no
    // polo e os anéis dominando a cena. O tom puxa o roxo da seção para o
    // marrom-rosado da foto, mantendo a família de cor no HUD.
    palette: ['#4d2f38', '#9a635c', '#cfa294', '#f4ebe0'],
    surface: {
      scale: 1.8,
      ridged: 0,
      bands: 0.9,
      bandFreq: 9,
      bandWarp: 2.2,
      mottle: 0.28,
      vortex: 0.55,
      vortexFreq: 62,
      relief: 0.004,
      contrast: 1.05,
      desat: 0.06,
      rimPower: 2.8,
      rimStrength: 0.9,
    },
    moons: [
      { radius: 0.12, distance: 5.6, speed: 0.8, wobble: 0.3 },
      { radius: 0.09, distance: 6.4, speed: 0.6, phase: 1.7, wobble: -0.4 },
      { radius: 0.14, distance: 7.2, speed: 0.45, phase: 3.9, wobble: 0.5 },
    ],
    seed: 47,
    rings: { inner: 2.15, outer: 5.1, tilt: 0.42, color: '#f4e6d4', opacity: 1 },
  },
  {
    id: 'suporte',
    name: 'Suporte',
    subtitle: 'Gigante de gelo',
    radius: 1.4,
    orbit: 36.8,
    flyTheta: 2.95,
    speed: 0.062,
    offset: 1.2,
    tilt: 0.2,
    spin: 0.16,
    base: '#ff5f57',
    dark: '#b32f2c',
    light: '#ffb9a4',
    glow: '#ff8a6f',
    // Referência: gigante de gelo — azul-petróleo profundo, faixas quebradas
    // por nuvens em filetes claros e um anel fino quase de perfil.
    palette: ['#071a24', '#12414f', '#3d7d8c', '#e2eff4'],
    surface: {
      scale: 2.1,
      ridged: 0,
      bands: 0.6,
      bandFreq: 7,
      bandWarp: 4.2,
      mottle: 0.6,
      relief: 0.008,
      contrast: 1.35,
      desat: 0.06,
      rimPower: 2.6,
      rimStrength: 1.25,
      // A seção continua coral no HUD; só a atmosfera segue a foto.
      rimColor: '#bfe6f5',
    },
    rings: { inner: 2.4, outer: 2.95, tilt: 1.05, color: '#cfe6ef', opacity: 0.3 },
    moons: [
      { radius: 0.11, distance: 4.2, speed: 0.75, wobble: 0.3 },
      { radius: 0.08, distance: 5.1, speed: 0.55, phase: 2.2, wobble: -0.45 },
      { radius: 0.13, distance: 6, speed: 0.4, phase: 4.4, wobble: 0.55 },
    ],
    seed: 59,
  },
]

export const BODIES = [SUN, ...PLANETS]

export const ORDER = BODIES.map((b) => b.id)

export function getBody(id) {
  return BODIES.find((b) => b.id === id)
}

import * as THREE from 'three'

const W = 1024
const H = 512

// O campo de ruído roda numa resolução menor e é reamostrado com interpolação:
// as manchas ficam orgânicas e a geração continua barata (6 corpos no boot).
const NW = 384
const NH = 192

const TAU = Math.PI * 2

/* ---------------------------------------------------------------- ruído */

function hash3(i, j, k, seed) {
  let h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1274126177) ^ Math.imul(seed, 3266489917)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296
}

function fade(t) {
  return t * t * (3 - 2 * t)
}

// Ruído de valor 3D. Amostrado sobre a esfera unitária ele não tem emenda na
// longitude nem aperto nos polos — o problema clássico de textura equiretangular.
function noise3(x, y, z, seed) {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const zi = Math.floor(z)
  const u = fade(x - xi)
  const v = fade(y - yi)
  const w = fade(z - zi)

  const c000 = hash3(xi, yi, zi, seed)
  const c100 = hash3(xi + 1, yi, zi, seed)
  const c010 = hash3(xi, yi + 1, zi, seed)
  const c110 = hash3(xi + 1, yi + 1, zi, seed)
  const c001 = hash3(xi, yi, zi + 1, seed)
  const c101 = hash3(xi + 1, yi, zi + 1, seed)
  const c011 = hash3(xi, yi + 1, zi + 1, seed)
  const c111 = hash3(xi + 1, yi + 1, zi + 1, seed)

  const x00 = c000 + (c100 - c000) * u
  const x10 = c010 + (c110 - c010) * u
  const x01 = c001 + (c101 - c001) * u
  const x11 = c011 + (c111 - c011) * u
  const y0 = x00 + (x10 - x00) * v
  const y1 = x01 + (x11 - x01) * v
  return y0 + (y1 - y0) * w
}

function fbm(x, y, z, seed, octaves) {
  let amp = 0.5
  let freq = 1
  let sum = 0
  let norm = 0
  for (let o = 0; o < octaves; o++) {
    sum += amp * noise3(x * freq, y * freq, z * freq, seed + o * 1013)
    norm += amp
    amp *= 0.5
    freq *= 2.03
  }
  return sum / norm
}

/* ---------------------------------------------------------------- cores */

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function clamp01(t) {
  return t < 0 ? 0 : t > 1 ? 1 : t
}

function sstep(a, b, t) {
  const u = clamp01((t - a) / (b - a))
  return u * u * (3 - 2 * u)
}

function contrast(t, k) {
  return clamp01((t - 0.5) * k + 0.5)
}

const OUT = [0, 0, 0]

// Rampa "cel": cor constante em volta de cada parada e transição curta no meio
// do caminho — o degrau do cartoon, mas com a borda suavizada (sem serrilhado).
function ramp(t, stops, soft) {
  const last = stops.length - 1
  if (t <= stops[0][0]) {
    const c = stops[0][1]
    OUT[0] = c[0]
    OUT[1] = c[1]
    OUT[2] = c[2]
    return OUT
  }
  if (t >= stops[last][0]) {
    const c = stops[last][1]
    OUT[0] = c[0]
    OUT[1] = c[1]
    OUT[2] = c[2]
    return OUT
  }
  let i = 0
  while (i < last && t > stops[i + 1][0]) i++
  const a = stops[i]
  const b = stops[i + 1]
  const u = (t - a[0]) / (b[0] - a[0])
  const s = sstep(0.5 - soft, 0.5 + soft, u)
  OUT[0] = a[1][0] + (b[1][0] - a[1][0]) * s
  OUT[1] = a[1][1] + (b[1][1] - a[1][1]) * s
  OUT[2] = a[1][2] + (b[1][2] - a[1][2]) * s
  return OUT
}

/* ------------------------------------------------------- campos por estilo */

const FIELDS = {
  continents(x, y, z, v, p, seed) {
    const base = fbm(x * 2.1, y * 2.1, z * 2.1, seed, 5)
    const detail = fbm(x * 8.5, y * 8.5, z * 8.5, seed + 77, 3)
    const t = contrast(base * 0.84 + detail * 0.16, 1.75)
    return ramp(
      t,
      [
        [0.0, p[0]],
        [0.4, p[1]],
        [0.53, p[2]],
        [0.68, p[3]],
        [0.86, p[4]],
      ],
      0.07
    )
  },

  bands(x, y, z, v, p, seed) {
    const warp = fbm(x * 1.5, y * 1.5, z * 1.5, seed, 4) - 0.5
    const turb = fbm(x * 6, y * 6, z * 6, seed + 311, 3) - 0.5
    const b = v * 9.5 + warp * 1.15 + turb * 0.4
    const wave = 0.5 + 0.5 * Math.sin(b * TAU)
    const tint = hash3(Math.floor(b), 0, 0, seed) * 0.3
    const t = clamp01(wave * 0.72 + tint)
    return ramp(
      t,
      [
        [0.0, p[0]],
        [0.28, p[1]],
        [0.52, p[2]],
        [0.76, p[3]],
        [1.0, p[4]],
      ],
      0.13
    )
  },

  swirl(x, y, z, v, p, seed) {
    // Deslocar o ponto de amostragem por outro ruído dá o aspecto marmorizado
    // de correntes oceânicas, sem as "pinceladas" repetidas de antes.
    const wx = fbm(x * 1.4 + 11, y * 1.4, z * 1.4, seed + 51, 3) - 0.5
    const wz = fbm(x * 1.4, y * 1.4, z * 1.4 + 7, seed + 97, 3) - 0.5
    const base = fbm(x * 2.5 + wx * 2.4, y * 2.5, z * 2.5 + wz * 2.4, seed, 5)
    const detail = fbm(x * 9, y * 9, z * 9, seed + 13, 3)
    const t = contrast(base * 0.86 + detail * 0.14, 1.6)
    return ramp(
      t,
      [
        [0.0, p[0]],
        [0.36, p[1]],
        [0.58, p[2]],
        [0.75, p[3]],
        [0.92, p[4]],
      ],
      0.1
    )
  },

  craters(x, y, z, v, p, seed) {
    const base = fbm(x * 2.3, y * 2.3, z * 2.3, seed, 5)
    const detail = fbm(x * 10, y * 10, z * 10, seed + 5, 3)
    const t = contrast(base * 0.8 + detail * 0.2, 1.35)
    return ramp(
      t,
      [
        [0.0, p[0]],
        [0.38, p[1]],
        [0.62, p[2]],
        [0.85, p[3]],
      ],
      0.14
    )
  },

  speckle(x, y, z, v, p, seed) {
    const wy = fbm(x * 1.2, y * 1.2 + 3, z * 1.2, seed + 21, 3) - 0.5
    const base = fbm(x * 3.1, y * 3.1 + wy * 2, z * 3.1, seed, 5)
    const detail = fbm(x * 12, y * 12, z * 12, seed + 9, 3)
    const t = contrast(base * 0.78 + detail * 0.22, 1.5)
    return ramp(
      t,
      [
        [0.0, p[0]],
        [0.42, p[1]],
        [0.6, p[2]],
        [0.78, p[3]],
        [0.93, p[4]],
      ],
      0.09
    )
  },

  sun(x, y, z, v, p, seed) {
    const cells = fbm(x * 4.2, y * 4.2, z * 4.2, seed, 4)
    const gran = fbm(x * 13, y * 13, z * 13, seed + 3, 3)
    const t = contrast(cells * 0.68 + gran * 0.32, 1.7)
    return ramp(
      t,
      [
        [0.0, p[1]],
        [0.34, p[2]],
        [0.62, p[3]],
        [0.88, p[4]],
      ],
      0.16
    )
  },
}

/* ------------------------------------------------------ detalhes vetoriais */

function rng(seed) {
  let a = seed * 2654435761
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Repete o traço nas duas cópias vizinhas para nada ser cortado na emenda.
function wrapped(ctx, x, draw) {
  for (const dx of [-W, 0, W]) {
    ctx.save()
    ctx.translate(x + dx, 0)
    draw()
    ctx.restore()
  }
}

// Contorno fechado suave por Catmull-Rom — sem os vértices retos de um polígono.
function blobPath(ctx, r, rand, lobes) {
  const pts = []
  for (let i = 0; i < lobes; i++) {
    const a = (i / lobes) * TAU
    const rr = r * (0.68 + rand() * 0.5)
    pts.push([Math.cos(a) * rr, Math.sin(a) * rr * 0.74])
  }
  ctx.beginPath()
  const n = pts.length
  ctx.moveTo((pts[n - 1][0] + pts[0][0]) / 2, (pts[n - 1][1] + pts[0][1]) / 2)
  for (let i = 0; i < n; i++) {
    const cur = pts[i]
    const next = pts[(i + 1) % n]
    ctx.quadraticCurveTo(cur[0], cur[1], (cur[0] + next[0]) / 2, (cur[1] + next[1]) / 2)
  }
  ctx.closePath()
}

// Luz vinda de cima-esquerda, igual em todos os corpos.
const LX = -0.42
const LY = -0.42

function drawCraters(ctx, pal, rand) {
  for (let i = 0; i < 54; i++) {
    const x = rand() * W
    const y = 26 + rand() * (H - 52)
    // Achata perto dos polos para compensar a projeção equiretangular.
    const lat = Math.abs(y / H - 0.5) * 2
    const stretch = 1 / Math.max(0.35, Math.cos(lat * 1.35))
    const r = (7 + rand() * 30) * (1 - lat * 0.35)
    if (r < 4) continue

    wrapped(ctx, x, () => {
      ctx.translate(0, y)
      ctx.scale(stretch, 1)

      ctx.save()
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, TAU)
      ctx.clip()

      ctx.fillStyle = pal[0]
      ctx.globalAlpha = 0.55
      ctx.fillRect(-r, -r, r * 2, r * 2)

      // Parede iluminada: um disco deslocado no sentido da luz, recortado no
      // círculo da cratera, deixa a meia-lua de sombra do lado oposto.
      ctx.globalAlpha = 0.5
      ctx.fillStyle = pal[3]
      ctx.beginPath()
      ctx.arc(r * LX * 0.7, r * LY * 0.7, r * 0.92, 0, TAU)
      ctx.fill()

      ctx.globalAlpha = 0.4
      ctx.fillStyle = pal[1]
      ctx.beginPath()
      ctx.arc(0, 0, r * 0.55, 0, TAU)
      ctx.fill()
      ctx.restore()

      // Borda erguida: clara no lado da luz, escura no oposto.
      ctx.globalAlpha = 0.5
      ctx.lineWidth = Math.max(1.2, r * 0.13)
      ctx.strokeStyle = pal[4]
      ctx.beginPath()
      ctx.arc(0, 0, r * 1.02, Math.PI * 0.55, Math.PI * 1.55)
      ctx.stroke()
      ctx.globalAlpha = 0.32
      ctx.strokeStyle = pal[0]
      ctx.beginPath()
      ctx.arc(0, 0, r * 1.02, Math.PI * 1.55, Math.PI * 2.55)
      ctx.stroke()
      ctx.globalAlpha = 1
    })
  }
}

function drawClouds(ctx, rand, amount) {
  const blur = 'filter' in ctx
  ctx.globalCompositeOperation = 'source-over'
  for (let i = 0; i < 26; i++) {
    const x = rand() * W
    const y = 40 + rand() * (H - 80)
    const lat = Math.abs(y / H - 0.5) * 2
    const r = (26 + rand() * 62) * (1 - lat * 0.4)
    if (blur) ctx.filter = `blur(${(6 + rand() * 10).toFixed(1)}px)`
    ctx.globalAlpha = (0.14 + rand() * 0.22) * amount
    ctx.fillStyle = '#ffffff'
    wrapped(ctx, x, () => {
      ctx.translate(0, y)
      ctx.scale(1.9 / Math.max(0.4, Math.cos(lat * 1.3)), 1)
      blobPath(ctx, r, rand, 9)
      ctx.fill()
    })
  }
  if (blur) ctx.filter = 'none'
  ctx.globalAlpha = 1
}

function drawCaps(ctx, amount) {
  const blur = 'filter' in ctx
  if (blur) ctx.filter = 'blur(9px)'
  for (const top of [true, false]) {
      const g = ctx.createLinearGradient(0, top ? 0 : H, 0, top ? H * 0.17 : H * 0.83)
    g.addColorStop(0, `rgba(255,255,255,${0.9 * amount})`)
    g.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, top ? 0 : H * 0.83, W, H * 0.17)
  }
  if (blur) ctx.filter = 'none'
}

function drawStorm(ctx, pal, rand) {
  const x = W * (0.2 + rand() * 0.5)
  const y = H * (0.42 + rand() * 0.22)
  const rx = 78 + rand() * 40
  const ry = rx * 0.46
  wrapped(ctx, x, () => {
    ctx.translate(0, y)
    ctx.rotate(-0.08)
    for (let i = 0; i < 4; i++) {
      const k = i / 3
      ctx.globalAlpha = 0.55 + k * 0.35
      ctx.fillStyle = [pal[0], pal[1], pal[3], pal[4]][i]
      ctx.beginPath()
      ctx.ellipse(0, 0, rx * (1 - k * 0.62), ry * (1 - k * 0.62), 0, 0, TAU)
      ctx.fill()
    }
    ctx.globalAlpha = 1
  })
}

function drawSparkles(ctx, pal, rand) {
  for (let i = 0; i < 200; i++) {
    const y = rand() * H
    const lat = Math.abs(y / H - 0.5) * 2
    if (rand() < lat * 0.6) continue
    ctx.globalAlpha = 0.2 + rand() * 0.55
    ctx.fillStyle = rand() > 0.45 ? pal[4] : pal[3]
    const r = 1 + rand() * 3.4
    ctx.beginPath()
    ctx.ellipse(rand() * W, y, r / Math.max(0.35, Math.cos(lat * 1.3)), r, 0, 0, TAU)
    ctx.fill()
  }
  ctx.globalAlpha = 1
}

function drawFlares(ctx, pal, rand) {
  const blur = 'filter' in ctx
  for (let i = 0; i < 16; i++) {
    const x = rand() * W
    const y = rand() * H
    const lat = Math.abs(y / H - 0.5) * 2
    const r = (20 + rand() * 46) * (1 - lat * 0.3)
    if (blur) ctx.filter = `blur(${(5 + rand() * 9).toFixed(1)}px)`
    ctx.globalAlpha = 0.2 + rand() * 0.3
    ctx.fillStyle = rand() > 0.5 ? pal[4] : pal[0]
    wrapped(ctx, x, () => {
      ctx.translate(0, y)
      ctx.scale(1.5 / Math.max(0.4, Math.cos(lat * 1.3)), 1)
      blobPath(ctx, r, rand, 8)
      ctx.fill()
    })
  }
  if (blur) ctx.filter = 'none'
  ctx.globalAlpha = 1
}

/* ------------------------------------------------------------------ build */

const cache = new Map()

export function bodyTexture(cfg) {
  if (cache.has(cfg.id)) return cache.get(cfg.id)

  const pal = cfg.palette.map(hexToRgb)
  const field = FIELDS[cfg.style]

  const small = document.createElement('canvas')
  small.width = NW
  small.height = NH
  const sctx = small.getContext('2d')
  const img = sctx.createImageData(NW, NH)
  const data = img.data

  let i = 0
  for (let y = 0; y < NH; y++) {
    const v = (y + 0.5) / NH
    const theta = v * Math.PI
    const sy = Math.cos(theta)
    const sr = Math.sin(theta)
    for (let x = 0; x < NW; x++) {
      const phi = ((x + 0.5) / NW) * TAU
      const c = field(sr * Math.cos(phi), sy, sr * Math.sin(phi), v, pal, cfg.seed)
      data[i++] = c[0]
      data[i++] = c[1]
      data[i++] = c[2]
      data[i++] = 255
    }
  }
  sctx.putImageData(img, 0, 0)

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(small, 0, 0, W, H)

  const rand = rng(cfg.seed + 101)
  const palHex = cfg.palette
  if (cfg.style === 'craters') drawCraters(ctx, palHex, rand)
  if (cfg.style === 'bands') drawStorm(ctx, palHex, rand)
  if (cfg.style === 'speckle') drawSparkles(ctx, palHex, rand)
  if (cfg.style === 'sun') drawFlares(ctx, palHex, rand)
  if (cfg.clouds) drawClouds(ctx, rand, cfg.clouds)
  if (cfg.caps) drawCaps(ctx, cfg.caps)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.anisotropy = 8
  cache.set(cfg.id, tex)
  return tex
}

const ringCache = new Map()

export function ringTexture(cfg) {
  const key = cfg.id + '-ring'
  if (ringCache.has(key)) return ringCache.get(key)

  const RW = 1024
  const c = document.createElement('canvas')
  c.width = RW
  c.height = 4
  const ctx = c.getContext('2d')
  const img = ctx.createImageData(RW, 4)
  const pal = cfg.palette.map(hexToRgb)

  for (let x = 0; x < RW; x++) {
    const u = x / RW
    // Ruído 1D em várias escalas: faixas finas em vez de barras aleatórias.
    const n =
      noise3(u * 90, 0.5, 0.5, cfg.seed) * 0.5 +
      noise3(u * 26, 1.5, 0.5, cfg.seed + 7) * 0.32 +
      noise3(u * 7, 2.5, 0.5, cfg.seed + 13) * 0.18
    // Divisão principal larga (tipo Cassini) mais uma secundária fina. São os
    // vazios que fazem o anel parecer um sistema, e não um disco liso.
    const cassini = sstep(0.014, 0.05, Math.abs(u - 0.58))
    const minor = 0.4 + 0.6 * sstep(0.005, 0.028, Math.abs(u - 0.24))
    // Bordas: entrada suave por dentro, corte mais seco por fora.
    const edges = sstep(0, 0.1, u) * sstep(0, 0.05, 1 - u)
    const alpha = clamp01(contrast(n, 1.7)) * cassini * minor * edges
    const tone = ramp(clamp01(n * 1.25), [
      [0.0, pal[1]],
      [0.45, pal[2]],
      [1.0, pal[3]],
    ], 0.2)
    for (let y = 0; y < 4; y++) {
      const i = (y * RW + x) * 4
      img.data[i] = tone[0]
      img.data[i + 1] = tone[1]
      img.data[i + 2] = tone[2]
      img.data[i + 3] = Math.round(alpha * 252)
    }
  }
  ctx.putImageData(img, 0, 0)

  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  ringCache.set(key, tex)
  return tex
}

let gradient = null

// Rampa de luz do toon. Passos ainda visíveis (é cartoon), mas com um degrau
// a mais e diferenças menores — quatro faixas duras achatavam a esfera.
export function toonGradient() {
  if (gradient) return gradient
  const steps = [0.5, 0.63, 0.76, 0.88, 1.0]
  const data = new Uint8Array(steps.length)
  for (let i = 0; i < steps.length; i++) data[i] = Math.round(255 * steps[i])
  const tex = new THREE.DataTexture(data, steps.length, 1, THREE.RedFormat)
  tex.minFilter = THREE.NearestFilter
  tex.magFilter = THREE.NearestFilter
  tex.generateMipmaps = false
  tex.needsUpdate = true
  gradient = tex
  return tex
}

let glowTex = null

export function glowTexture() {
  if (glowTex) return glowTex
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.22, 'rgba(255,255,255,0.55)')
  g.addColorStop(0.55, 'rgba(255,255,255,0.12)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  glowTex = new THREE.CanvasTexture(c)
  return glowTex
}

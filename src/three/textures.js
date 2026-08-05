import * as THREE from 'three'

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

/* ------------------------------------------------------------------ build */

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

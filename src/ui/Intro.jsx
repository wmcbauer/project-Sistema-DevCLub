import { useEffect, useRef, useState } from 'react'
import { useApp } from '../store'
import MagicRings from './MagicRings'

// Segurar acelera o cubo e as ondas juntos até os 3,5s, quando o cubo se
// parte. Soltar antes disso desacelera de volta — não é um clique, é uma
// carga que precisa ser sustentada.
const CHARGE_MS = 3500
const RELEASE_EASE_MS = 600
const IDLE_DEG_PER_S = 360 / 11
const CHARGED_DEG_PER_S = 900
const IDLE_RING_SPEED = 0.7
const CHARGED_RING_SPEED = 3.2

// Cada face vira uma grade de TILE_N × TILE_N cacos (em vez de voar inteira
// de uma vez) — a mesma geometria de grade é reaproveitada nas 6 faces, só
// muda a orientação de repouso (herdada da face-pai) e o pedaço de imagem
// que cada caco mostra (background-position fatiando o logo).
const TILE_N = 4
const FACE_TILES = (() => {
  const tiles = []
  for (let row = 0; row < TILE_N; row++) {
    for (let col = 0; col < TILE_N; col++) {
      const ox = (col + 0.5) / TILE_N - 0.5
      const oy = (row + 0.5) / TILE_N - 0.5
      const dist = Math.hypot(ox, oy)
      tiles.push({
        key: `${row}-${col}`,
        style: {
          left: `${(col / TILE_N) * 100}%`,
          top: `${(row / TILE_N) * 100}%`,
          width: `${100 / TILE_N}%`,
          height: `${100 / TILE_N}%`,
          backgroundImage: 'url(/assets/logo-devclub.png)',
          backgroundSize: `${TILE_N * 100}% ${TILE_N * 100}%`,
          backgroundPosition: `${(col / (TILE_N - 1)) * 100}% ${(row / (TILE_N - 1)) * 100}%`,
          '--dx': `${Math.round(ox * 560)}px`,
          '--dy': `${Math.round(oy * 560)}px`,
          '--dz': `${Math.round(560 + dist * 480)}px`,
          '--rot': `${Math.round(ox * 100 - oy * 70)}deg`,
          '--tile-delay': `${(dist * 0.1).toFixed(3)}s`,
        },
      })
    }
  }
  return tiles
})()

function CubeFaceTiles() {
  return FACE_TILES.map((t) => <span key={t.key} className="intro__tile" style={t.style} />)
}

export function Intro() {
  const phase = useApp((s) => s.phase)
  const enter = useApp((s) => s.enter)

  const cubeRef = useRef(null)
  const angleRef = useRef({ x: 10, y: 18 })
  const holdingRef = useRef(false)
  const holdStartRef = useRef(0)
  const easeRef = useRef(0)
  const triggeredRef = useRef(false)
  const rafRef = useRef(0)
  const lastTRef = useRef(0)

  const [ringSpeed, setRingSpeed] = useState(IDLE_RING_SPEED)
  // Só troca 2x por gesto (no pointerdown/pointerup), não a cada frame —
  // usado apenas pra trocar o texto de dica enquanto o gesto está ativo.
  const [holding, setHolding] = useState(false)

  const visible = phase === 'intro' || phase === 'entering'
  const leaving = phase === 'entering'

  useEffect(() => {
    if (!visible) return

    lastTRef.current = performance.now()

    const tick = (t) => {
      const dt = Math.min(0.05, (t - lastTRef.current) / 1000)
      lastTRef.current = t

      if (holdingRef.current && !triggeredRef.current) {
        const held = t - holdStartRef.current
        easeRef.current = Math.min(1, held / CHARGE_MS)
        if (held >= CHARGE_MS) {
          triggeredRef.current = true
          holdingRef.current = false
          enter()
        }
      } else if (!triggeredRef.current) {
        easeRef.current = Math.max(0, easeRef.current - dt / (RELEASE_EASE_MS / 1000))
      }

      // Curva ao quadrado: acelera devagar no começo e dispara perto dos 3,5s.
      const eased = easeRef.current * easeRef.current
      const degPerS = IDLE_DEG_PER_S + (CHARGED_DEG_PER_S - IDLE_DEG_PER_S) * eased
      angleRef.current.x += degPerS * dt
      angleRef.current.y += degPerS * dt

      if (cubeRef.current) {
        cubeRef.current.style.transform = `rotateX(${angleRef.current.x}deg) rotateY(${angleRef.current.y}deg)`
      }

      const nextRingSpeed = IDLE_RING_SPEED + (CHARGED_RING_SPEED - IDLE_RING_SPEED) * eased
      setRingSpeed((prev) => (Math.abs(prev - nextRingSpeed) > 0.01 ? nextRingSpeed : prev))

      if (import.meta.env.DEV) {
        window.__introCharge = {
          holding: holdingRef.current,
          triggered: triggeredRef.current,
          ease: easeRef.current,
          eased,
          degPerS,
          ringSpeed: nextRingSpeed,
        }
      }

      // Depois que a quebra dispara, o loop para — o cubo congela na hora
      // exata em que estourou, e os cacos assumem dali em diante.
      if (!triggeredRef.current) rafRef.current = requestAnimationFrame(tick)
    }

    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [visible, enter])

  if (!visible) return null

  const startHold = (e) => {
    if (phase !== 'intro' || triggeredRef.current) return
    e.preventDefault()
    holdingRef.current = true
    holdStartRef.current = performance.now()
    setHolding(true)
  }
  const endHold = () => {
    holdingRef.current = false
    setHolding(false)
  }

  return (
    <div
      className={`intro ${leaving ? 'intro--leaving' : ''}`}
      onPointerDown={startHold}
      onPointerUp={endHold}
      onPointerLeave={endHold}
      onPointerCancel={endHold}
    >
      <div className="intro__stage">
        <div className="intro__logo">
          <div className="intro__rings">
            <MagicRings
              color="#3ddc57"
              colorTwo="#a7f7bd"
              ringCount={4}
              speed={ringSpeed}
              attenuation={24}
              lineThickness={1.2}
              baseRadius={0.035}
              radiusStep={0.045}
              scaleRate={0.05}
              opacity={0.24}
              noiseAmount={0.03}
              ringGap={1.4}
              fadeIn={0.7}
              fadeOut={0.5}
              followMouse={false}
            />
          </div>
          <div className="intro__cube-wrap">
            <div className="intro__cube" ref={cubeRef}>
              <div className="intro__cube-face intro__cube-face--front">
                <CubeFaceTiles />
              </div>
              <div className="intro__cube-face intro__cube-face--back">
                <CubeFaceTiles />
              </div>
              <div className="intro__cube-face intro__cube-face--right">
                <CubeFaceTiles />
              </div>
              <div className="intro__cube-face intro__cube-face--left">
                <CubeFaceTiles />
              </div>
              <div className="intro__cube-face intro__cube-face--top">
                <CubeFaceTiles />
              </div>
              <div className="intro__cube-face intro__cube-face--bottom">
                <CubeFaceTiles />
              </div>
            </div>
          </div>
          <div className="intro__portal" />
        </div>
        <h1 className="intro__title">Bem-vindo ao sistema DevClub</h1>
        <p className="intro__hint">{holding ? 'continue segurando…' : 'segure para entrar em órbita'}</p>
      </div>
      <div className="intro__fade" />
    </div>
  )
}

import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { ringTexture } from './textures'
import { makePlanetMaterial } from './planetMaterial'
import { flight, step, worldPositions } from '../flight'
import { PlanetIcons } from './PlanetIcons'

function Rings({ cfg }) {
  const geometry = useMemo(() => {
    const { inner, outer } = cfg.rings
    const g = new THREE.RingGeometry(inner, outer, 128, 3)
    const pos = g.attributes.position
    const uv = g.attributes.uv
    const v = new THREE.Vector3()
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i)
      uv.setXY(i, (v.length() - inner) / (outer - inner), 0.5)
    }
    return g
  }, [cfg])

  return (
    <mesh geometry={geometry} rotation={[-Math.PI / 2 + cfg.rings.tilt, 0, 0.2]}>
      <meshBasicMaterial
        map={ringTexture(cfg)}
        side={THREE.DoubleSide}
        transparent
        opacity={cfg.rings.opacity ?? 0.95}
        depthWrite={false}
      />
    </mesh>
  )
}

const MOON_CFG = {
  palette: ['#5b5f68', '#8b8f98', '#c2c6cf', '#e8ebf0'],
  glow: '#c9d4e4',
  seed: 3,
  surface: { scale: 4.2, ridged: 0.9, relief: 0.055, contrast: 1.5, desat: 0.85, rimStrength: 0.25 },
}

// Todas as luas partilham um material: mesma rocha, e o three reaproveita o
// programa compilado.
const moonMaterial = makePlanetMaterial(MOON_CFG)

function Moon({ spec }) {
  const ref = useRef()
  const t = useRef(spec.phase ?? 0)

  useFrame((_, delta) => {
    const dt = step(delta)
    t.current += dt * spec.speed * flight.timeScale
    if (!ref.current) return
    ref.current.position.set(
      Math.cos(t.current) * spec.distance,
      Math.sin(t.current * 0.7) * (spec.wobble ?? 0.5),
      Math.sin(t.current) * spec.distance
    )
  })

  return (
    <mesh ref={ref} material={moonMaterial}>
      <sphereGeometry args={[spec.radius, 40, 28]} />
    </mesh>
  )
}

// Linha de verdade, não um anel fino de geometria: um anel com 0,03 de largura
// cai abaixo de um pixel nas órbitas externas e começa a piscar e a se partir.
// A linha da GPU tem sempre 1px, em qualquer distância.
function OrbitLine({ radius }) {
  const geometry = useMemo(() => {
    const points = []
    const segments = 256
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2
      points.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius))
    }
    return new THREE.BufferGeometry().setFromPoints(points)
  }, [radius])

  return (
    <lineLoop geometry={geometry}>
      <lineBasicMaterial color="#8b93a3" transparent opacity={0.28} depthWrite={false} />
    </lineLoop>
  )
}

// Ângulo-alvo do planeta durante a travessia: o mesmo ponto (theta, sem o
// deslocamento de câmera) usado para construir o waypoint da curva em
// CameraRig, convertido da convenção da curva (x = r·senθ) para a convenção
// da órbita (x = r·cosα) — daí o π/2 de diferença — e compensado pelo azimute
// congelado no instante em que a rolagem começou.
function flightTarget(cfg) {
  return Math.PI / 2 - cfg.flyTheta - flight.travelAzimuth
}

// Diferença angular pelo caminho mais curto: sem isso, o lerp giraria pelo
// lado longo sempre que o alvo cruzasse a costura de ±π.
function shortestDelta(from, to) {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from))
}

export function Planet({ cfg }) {
  const pivot = useRef()
  const surface = useRef()
  const angle = useRef(cfg.offset)
  const material = useMemo(() => makePlanetMaterial(cfg), [cfg])
  const baseRim = material.uniforms.uRimStrength.value

  useFrame((_, delta) => {
    const dt = step(delta)

    if (flight.locked) {
      const d = shortestDelta(angle.current, flightTarget(cfg))
      angle.current += d * (1 - Math.exp(-3 * dt))
    } else {
      angle.current += dt * cfg.speed * flight.timeScale
    }

    if (pivot.current) {
      pivot.current.position.set(
        Math.cos(angle.current) * cfg.orbit,
        0,
        Math.sin(angle.current) * cfg.orbit
      )
      if (!worldPositions[cfg.id]) worldPositions[cfg.id] = new THREE.Vector3()
      pivot.current.getWorldPosition(worldPositions[cfg.id])
    }

    // O planeta que está "em capítulo" no momento brilha e cresce um pouco —
    // o mesmo realce que antes só reagia ao hover, agora sincronizado com o
    // cartão flutuante em vez do cursor, já que o planeta deixou de ser clicável.
    const chapter = flight.chapterOpacity[cfg.id] ?? 0
    const rim = material.uniforms.uRimStrength
    rim.value += (baseRim * (1 + chapter * 1.1) - rim.value) * (1 - Math.exp(-8 * dt))

    if (surface.current) {
      surface.current.rotation.y += dt * cfg.spin * flight.timeScale
      const target = 1 + chapter * 0.12
      surface.current.scale.lerp({ x: target, y: target, z: target }, 1 - Math.exp(-8 * dt))
    }
  })

  return (
    <group rotation={[cfg.tilt, 0, 0]}>
      <OrbitLine radius={cfg.orbit} />
      <group ref={pivot}>
        <mesh ref={surface} rotation={[0.18, 0, 0.12]} material={material}>
          <sphereGeometry args={[cfg.radius, 96, 64]} />
        </mesh>

        {cfg.rings && <Rings cfg={cfg} />}
        {cfg.moons?.map((spec, i) => (
          <Moon key={i} spec={spec} />
        ))}
        {cfg.icons && <PlanetIcons keys={cfg.icons} radius={cfg.radius} chapterId={cfg.id} />}
      </group>
    </group>
  )
}

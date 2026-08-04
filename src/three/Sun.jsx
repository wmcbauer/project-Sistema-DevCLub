import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { glowTexture } from './textures'
import { makeSunMaterial } from './sunMaterial'
import { flight, step } from '../flight'
import { SUN } from '../data/planets'

export function Sun() {
  const surface = useRef()
  const halo = useRef()
  const material = useMemo(() => makeSunMaterial(SUN), [])

  useFrame((state, delta) => {
    const dt = step(delta)
    // O plasma escoa mesmo com o Sol quase parado — a rotação sozinha faria a
    // granulação passar como um decalque rígido.
    material.uniforms.uTime.value += dt * flight.timeScale
    if (surface.current) {
      surface.current.rotation.y += dt * 0.05 * flight.timeScale
      // Cresce um pouco quando o capítulo "Carreira" está em cena — o mesmo
      // realce que os planetas ganham ao passar pelo deles.
      const chapter = flight.chapterOpacity.sol ?? 0
      const target = 1 + chapter * 0.08
      surface.current.scale.lerp({ x: target, y: target, z: target }, 1 - Math.exp(-8 * dt))
    }
    if (halo.current) {
      const pulse = 1 + Math.sin(state.clock.elapsedTime * 1.1) * 0.03
      halo.current.scale.setScalar(SUN.radius * 5 * pulse)
    }
  })

  return (
    <group>
      <pointLight position={[0, 0, 0]} intensity={2.6} distance={0} decay={0} color="#fff0c4" />

      <sprite ref={halo}>
        <spriteMaterial
          map={glowTexture()}
          color={SUN.corona}
          blending={THREE.AdditiveBlending}
          transparent
          depthWrite={false}
          opacity={0.9}
        />
      </sprite>

      <mesh ref={surface} material={material}>
        <sphereGeometry args={[SUN.radius, 96, 64]} />
      </mesh>
    </group>
  )
}

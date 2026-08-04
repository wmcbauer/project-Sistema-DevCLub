import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { flight } from '../flight'

const COUNT = 520

export function WarpTunnel() {
  const rig = useRef()
  const mesh = useRef()

  const streaks = useMemo(
    () =>
      Array.from({ length: COUNT }, () => ({
        a: Math.random() * Math.PI * 2,
        r: 2.5 + Math.random() * 26,
        z: -3 - Math.random() * 150,
        len: 1.5 + Math.random() * 9,
      })),
    []
  )

  const dummy = useMemo(() => new THREE.Object3D(), [])

  useFrame(({ camera }) => {
    if (!rig.current || !mesh.current) return
    rig.current.position.copy(camera.position)
    rig.current.quaternion.copy(camera.quaternion)

    const w = flight.warp
    rig.current.visible = w > 0.015
    if (!rig.current.visible) return

    for (let i = 0; i < COUNT; i++) {
      const s = streaks[i]
      dummy.position.set(Math.cos(s.a) * s.r, Math.sin(s.a) * s.r, s.z)
      dummy.scale.set(1, 1, s.len * (0.3 + w * 11))
      dummy.updateMatrix()
      mesh.current.setMatrixAt(i, dummy.matrix)
    }
    mesh.current.instanceMatrix.needsUpdate = true
    mesh.current.material.opacity = Math.min(1, w * 1.1)
  })

  return (
    <group ref={rig}>
      <instancedMesh ref={mesh} args={[undefined, undefined, COUNT]} frustumCulled={false}>
        <boxGeometry args={[0.05, 0.05, 1]} />
        <meshBasicMaterial
          color="#c8f2ff"
          transparent
          opacity={0}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  )
}

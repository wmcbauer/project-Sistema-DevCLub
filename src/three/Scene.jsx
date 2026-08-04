import { Stars } from '@react-three/drei'
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing'
import { PLANETS } from '../data/planets'
import { CameraRig } from './CameraRig'
import { Planet } from './Planet'
import { Sun } from './Sun'
import { WarpEffect } from './WarpEffect'
import { WarpTunnel } from './WarpTunnel'

export function Scene() {
  return (
    <>
      <color attach="background" args={['#050510']} />
      <fog attach="fog" args={['#0a0a1c', 120, 460]} />

      <ambientLight intensity={0.75} />
      <directionalLight position={[-40, 26, -30]} intensity={0.45} color="#7aa6ff" />

      <Stars radius={260} depth={90} count={5200} factor={5} saturation={0} fade speed={0.4} />

      <CameraRig />
      <Sun />
      {PLANETS.map((cfg) => (
        <Planet key={cfg.id} cfg={cfg} />
      ))}

      <WarpTunnel />

      <EffectComposer disableNormalPass multisampling={0}>
        <Bloom intensity={0.85} luminanceThreshold={0.32} luminanceSmoothing={0.5} mipmapBlur />
        <WarpEffect />
        <Vignette eskil={false} offset={0.28} darkness={0.72} />
      </EffectComposer>
    </>
  )
}

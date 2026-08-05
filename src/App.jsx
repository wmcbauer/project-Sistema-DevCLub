import { Canvas } from '@react-three/fiber'
import { Suspense } from 'react'
import { Scene } from './three/Scene'
import { Intro } from './ui/Intro'
import { Hud } from './ui/Hud'
import { Page } from './ui/Page'
import { TechModal } from './ui/TechModal'
import { useApp } from './store'

export default function App() {
  const phase = useApp((s) => s.phase)

  return (
    <div className="app">
      <div className="stage">
        <Canvas
          dpr={[1, 1.75]}
          gl={{ antialias: false, powerPreference: 'high-performance' }}
          camera={{ position: [0, 46, 210], fov: 45, near: 0.1, far: 2000 }}
        >
          <Suspense fallback={null}>
            <Scene />
          </Suspense>
        </Canvas>
      </div>

      {/* Só o menu principal rola. Antes do clique inicial a página desmonta,
          o documento volta a caber na tela e a rolagem some sozinha. */}
      {phase === 'system' && <Page />}

      <Hud />
      <Intro />
      <TechModal />
    </div>
  )
}

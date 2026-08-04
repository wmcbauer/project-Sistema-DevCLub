import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { flight, step, worldPositions } from '../flight'
import { FLYTHROUGH, OVERVIEW_R, OVERVIEW_Y, CHAPTER_SIDE } from './flightPath'

const UP = new THREE.Vector3(0, 1, 0)
const BASE_FOV = 45

export function CameraRig() {
  const camera = useThree((s) => s.camera)

  const desiredPos = useRef(new THREE.Vector3(0, OVERVIEW_Y, OVERVIEW_R))
  const desiredLook = useRef(new THREE.Vector3(0, 0, 0))
  const look = useRef(new THREE.Vector3(0, 0, 0))
  const flyPos = useRef(new THREE.Vector3())
  const flyTangent = useRef(new THREE.Vector3())
  const tangentAim = useRef(new THREE.Vector3())
  const rightVec = useRef(new THREE.Vector3())
  const sideFocus = useRef(new THREE.Vector3())
  const dirToFocus = useRef(new THREE.Vector3())
  const lastApproachToken = useRef(flight.approachToken)
  const approachAge = useRef(999)

  useFrame((state, delta) => {
    const dt = step(delta)

    flight.warp += (flight.warpTarget - flight.warp) * (1 - Math.exp(-7 * dt))

    const t = state.clock.elapsedTime
    const idleAzimuth = t * 0.032
    const travel = flight.travel

    if (travel > 0.0005) {
      if (!flight.locked) {
        flight.locked = true
        flight.travelAzimuth = idleAzimuth
      }

      FLYTHROUGH.getPoint(travel, flyPos.current)
      flyPos.current.applyAxisAngle(UP, flight.travelAzimuth)

      desiredPos.current.copy(flyPos.current)
      // A respiração vertical some conforme mergulha: durante a travessia ela
      // viraria tremor, já que a câmera está perto dos corpos.
      desiredPos.current.y += Math.sin(t * 0.18) * 1.6 * (1 - travel)

      // Base: olha na direção do próprio trajeto, não para um ponto do mundo.
      // Mirar sempre no centro do sistema fazia a câmera girar para continuar
      // vendo-o e reencontrar planetas já ultrapassados; a tangente aponta
      // sempre para onde a curva vai a seguir, nunca para trás.
      FLYTHROUGH.getTangent(Math.min(0.999, travel), flyTangent.current)
      flyTangent.current.applyAxisAngle(UP, flight.travelAzimuth)
      tangentAim.current.copy(desiredPos.current).addScaledVector(flyTangent.current, 40)

      // Puxa a mira para o planeta cujo cartão está mais em cena — sem isso, o
      // texto descreve um corpo que pode estar fora do quadro (a tangente só
      // aponta "para a frente", não necessariamente para o assunto do momento).
      // Cai de volta para a tangente pura entre capítulos, então a câmera nunca
      // se prende olhando para trás em busca de algo já ultrapassado.
      let focusId = null
      let focusWeight = 0
      for (const id in flight.chapterOpacity) {
        const op = flight.chapterOpacity[id]
        if (op > focusWeight) {
          focusWeight = op
          focusId = id
        }
      }

      if (focusId && focusWeight > 0.01) {
        const focusPos = worldPositions[focusId] ?? worldPositions.sol

        // Mira desviada para o lado oposto ao do cartão de texto: olhar um
        // pouco além do corpo, na direção do texto, empurra o corpo para o
        // lado livre da tela em vez de deixá-lo atrás do próprio cartão. O
        // desvio é em unidades de mundo, proporcional à distância até o
        // corpo — assim o afastamento em tela fica parecido perto ou longe.
        // O vetor "direita" precisa vir da direção real até o corpo (não da
        // tangente do trajeto): perto dos planetas a câmera olha bem de lado
        // em relação ao percurso, e a tangente dava a direita errada.
        dirToFocus.current.subVectors(focusPos, desiredPos.current).normalize()
        rightVec.current.crossVectors(dirToFocus.current, UP).normalize()
        const dist = desiredPos.current.distanceTo(focusPos)
        const vFov = THREE.MathUtils.degToRad(camera.fov)
        const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect)
        const lateral = dist * Math.tan(hFov / 2) * 0.5
        const sideSign = CHAPTER_SIDE[focusId] === 'right' ? 1 : -1
        sideFocus.current.copy(focusPos).addScaledVector(rightVec.current, lateral * sideSign)

        desiredLook.current.lerpVectors(tangentAim.current, sideFocus.current, Math.min(1, focusWeight * 1.5))
      } else {
        desiredLook.current.copy(tangentAim.current)
      }
    } else {
      flight.locked = false
      desiredPos.current.set(
        Math.sin(idleAzimuth) * OVERVIEW_R,
        OVERVIEW_Y + Math.sin(t * 0.18) * 1.6,
        Math.cos(idleAzimuth) * OVERVIEW_R
      )
      desiredLook.current.set(0, 0.5, 0)

      if (lastApproachToken.current !== flight.approachToken) {
        lastApproachToken.current = flight.approachToken
        approachAge.current = 0
        // Empurra a câmera bem pra trás nesse exato frame — o lerp normal,
        // logo abaixo, é que traz ela de volta, devagar de propósito.
        camera.position.set(
          desiredPos.current.x * 2.6,
          desiredPos.current.y + 55,
          desiredPos.current.z * 2.6
        )
      } else {
        approachAge.current += dt
      }
    }

    // Janela dedicada e mais lenta logo depois de um pulseApproach — sem
    // isso o warp (que também acelera o lerp) deixaria a volta rápida
    // demais pra ler como uma aproximação.
    const approaching = approachAge.current < 2.4
    const lambda = approaching ? 0.85 : 1.25 + flight.warp * 5.5 + (travel > 0.001 ? 4.5 : 0)
    const alpha = 1 - Math.exp(-lambda * dt)
    camera.position.lerp(desiredPos.current, alpha)
    look.current.lerp(desiredLook.current, alpha)
    camera.lookAt(look.current)

    const fov = BASE_FOV + flight.warp * 24
    if (Math.abs(camera.fov - fov) > 0.02) {
      camera.fov = fov
      camera.updateProjectionMatrix()
    }
  })

  return null
}

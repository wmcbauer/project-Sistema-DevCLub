import { useMemo } from 'react'
import * as THREE from 'three'

const vertex = /* glsl */ `
varying vec3 vNormal;
varying vec3 vView;
void main() {
  vNormal = normalize(normalMatrix * normal);
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  vView = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`

const fragment = /* glsl */ `
uniform vec3 color;
uniform float power;
uniform float strength;
varying vec3 vNormal;
varying vec3 vView;
void main() {
  float f = pow(1.0 - abs(dot(vNormal, vView)), power);
  gl_FragColor = vec4(color, f * strength);
}
`

export function Atmosphere({ radius, color, scale = 1.22, power = 2.6, strength = 0.9 }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        uniforms: {
          color: { value: new THREE.Color(color) },
          power: { value: power },
          strength: { value: strength },
        },
        transparent: true,
        side: THREE.BackSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [color, power, strength]
  )

  return (
    <mesh material={material} scale={scale}>
      <sphereGeometry args={[radius, 48, 32]} />
    </mesh>
  )
}

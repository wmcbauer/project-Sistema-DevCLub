import * as THREE from 'three'
import { NOISE_GLSL } from './noiseChunk'

// A estrela não recebe luz, ela emite. Então nada de difusa e terminador aqui:
// o que dá volume é o escurecimento de limbo (a borda do disco é mais fria que
// o centro) mais um anel fino de cromosfera bem na quina.

const vertexShader = /* glsl */ `
varying vec3 vObj;
varying vec3 vWorld;
varying mat3 vToWorld;

void main() {
  vObj = position;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  vToWorld = mat3(modelMatrix);
  gl_Position = projectionMatrix * viewMatrix * world;
}
`

const fragmentShader = /* glsl */ `
uniform vec3 uDeep;
uniform vec3 uMid;
uniform vec3 uCore;
uniform vec3 uFlare;

uniform float uTime;
uniform float uScale;
uniform float uLimb;
uniform float uEdge;
uniform float uContrast;

varying vec3 vObj;
varying vec3 vWorld;
varying mat3 vToWorld;

${NOISE_GLSL}

void main() {
  vec3 n = normalize(vObj);
  vec3 q = n * uScale;

  // Duas escalas: células de convecção grandes e granulação fina por cima.
  // Cada uma deriva num sentido diferente, então o plasma nunca repete o padrão.
  float cells = fbm(q + vec3(uTime * 0.02, uTime * 0.008, 0.0));
  float gran = fbm3(q * 3.4 + vec3(0.0, uTime * 0.06, uTime * 0.03));
  float h = clamp((cells * 0.68 + gran * 0.32 - 0.5) * uContrast + 0.5, 0.0, 1.0);

  vec3 col = mix(uDeep, uMid, smoothstep(0.22, 0.48, h));
  col = mix(col, uCore, smoothstep(0.44, 0.72, h));
  col = mix(col, uFlare, smoothstep(0.72, 0.94, h));

  vec3 Ng = normalize(vToWorld * n);
  vec3 V = normalize(cameraPosition - vWorld);
  float mu = clamp(dot(Ng, V), 0.0, 1.0);

  col *= 1.0 - uLimb * (1.0 - mu);
  col += uFlare * pow(1.0 - mu, 6.0) * uEdge;

  gl_FragColor = vec4(col, 1.0);
}
`

// Valores acima de 1 de propósito: é o que faz o bloom pegar a estrela e não os
// planetas. As cores vão direto em espaço linear.
const DEFAULTS = {
  deep: [1.05, 0.42, 0.07],
  mid: [1.55, 0.78, 0.14],
  core: [2.1, 1.45, 0.38],
  flare: [2.6, 2.2, 1.3],
  scale: 4.2,
  limb: 0.42,
  edge: 0.5,
  contrast: 1.5,
}

export function makeSunMaterial(cfg = {}) {
  const s = { ...DEFAULTS, ...(cfg.star || {}) }

  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uDeep: { value: new THREE.Color(...s.deep) },
      uMid: { value: new THREE.Color(...s.mid) },
      uCore: { value: new THREE.Color(...s.core) },
      uFlare: { value: new THREE.Color(...s.flare) },
      uTime: { value: 0 },
      uScale: { value: s.scale },
      uLimb: { value: s.limb },
      uEdge: { value: s.edge },
      uContrast: { value: s.contrast },
    },
  })
}

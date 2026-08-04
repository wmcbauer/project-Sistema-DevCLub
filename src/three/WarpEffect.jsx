import { forwardRef, useMemo } from 'react'
import * as THREE from 'three'
import { Effect, BlendFunction } from 'postprocessing'
import { flight } from '../flight'

const fragment = /* glsl */ `
uniform float intensity;
uniform float dim;

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec3 col = inputColor.rgb;
  float k = clamp(intensity, 0.0, 1.0);

  if (k >= 0.003) {
    vec2 dir = uv - vec2(0.5);
    vec3 acc = vec3(0.0);
    const int SAMPLES = 14;

    for (int i = 0; i < SAMPLES; i++) {
      float f = float(i) / float(SAMPLES);
      float s = 1.0 - k * 0.45 * f;
      float split = k * 0.014 * (0.35 + f);
      acc.r += texture2D(inputBuffer, vec2(0.5) + dir * (s + split)).r;
      acc.g += texture2D(inputBuffer, vec2(0.5) + dir * s).g;
      acc.b += texture2D(inputBuffer, vec2(0.5) + dir * (s - split)).b;
    }

    acc /= float(SAMPLES);
    col = mix(col, acc, k);
    col += k * 0.16 * vec3(0.5, 0.78, 1.0) * smoothstep(0.08, 0.62, length(dir));
  }

  // Recuo da cena conforme o conteúdo sobe: dessatura e escurece. Sai de graça
  // nesta passada, em vez de um filter CSS sobre o canvas inteiro.
  float d = clamp(dim, 0.0, 1.0);
  if (d > 0.001) {
    float luma = dot(col, vec3(0.299, 0.587, 0.114));
    col = mix(col, vec3(luma), d * 0.85);
    col *= 1.0 - d * 0.78;
  }

  outputColor = vec4(col, inputColor.a);
}
`

class WarpEffectImpl extends Effect {
  constructor() {
    super('WarpEffect', fragment, {
      blendFunction: BlendFunction.NORMAL,
      uniforms: new Map([
        ['intensity', new THREE.Uniform(0)],
        ['dim', new THREE.Uniform(0)],
      ]),
    })
  }

  update() {
    this.uniforms.get('intensity').value = flight.warp
    this.uniforms.get('dim').value = flight.dim
  }
}

export const WarpEffect = forwardRef((props, ref) => {
  const effect = useMemo(() => new WarpEffectImpl(), [])
  return <primitive ref={ref} object={effect} dispose={null} />
})

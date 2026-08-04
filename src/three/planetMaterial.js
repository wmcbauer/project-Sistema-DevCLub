import * as THREE from 'three'
import { NOISE_GLSL } from './noiseChunk'

// Superfície gerada no shader, não em textura. O que dá aparência real não é
// resolução: é o relevo. A altura vem de ruído fBm/ridged amostrado na esfera
// unitária em espaço de objeto (gira junto com o planeta, sem emenda e sem
// aperto nos polos), e a normal é perturbada pelo gradiente dessa altura.
// Custo de boot: zero.

const vertexShader = /* glsl */ `
varying vec3 vObj;
varying vec3 vWorld;
varying mat3 vToWorld;

void main() {
  vObj = position;
  vec4 world = modelMatrix * vec4(position, 1.0);
  vWorld = world.xyz;
  // O three só declara modelMatrix no vertex shader, então a base para levar a
  // normal ao mundo viaja como varying.
  vToWorld = mat3(modelMatrix);
  gl_Position = projectionMatrix * viewMatrix * world;
}
`

const fragmentShader = /* glsl */ `
uniform vec3 uLow;
uniform vec3 uMid;
uniform vec3 uHigh;
uniform vec3 uPeak;
uniform vec3 uRim;
uniform vec3 uAmbient;
uniform vec3 uSunColor;
uniform vec3 uSunPos;
uniform vec3 uSpotColor;
uniform vec3 uRayColor;
uniform vec3 uRayDir;

uniform float uScale;
uniform float uSeed;
uniform float uRidged;
uniform float uRelief;
uniform float uContrast;
uniform float uBands;
uniform float uBandFreq;
uniform float uBandWarp;
uniform float uMottle;
uniform float uVortex;
uniform float uVortexFreq;
uniform float uOcean;
uniform float uSpecular;
uniform float uDesat;
uniform float uRimPower;
uniform float uRimStrength;
uniform float uSpotStrength;
uniform float uSpotLevel;
uniform float uSpotLat;
uniform float uSpotLon;
uniform float uSpotW;
uniform float uSpotH;
uniform float uRayStrength;
uniform float uRayCore;
uniform float uRayReach;
uniform float uRayCount;

varying vec3 vObj;
varying vec3 vWorld;
varying mat3 vToWorld;

${NOISE_GLSL}

// Cristas: o valor absoluto dobra o ruído em torno de zero e o quadrado afina
// os picos. É o que dá as cordilheiras e os vincos do terreno rochoso.
float ridge(vec3 p) {
  float sum = 0.0;
  float amp = 0.5;
  for (int i = 0; i < 6; i++) {
    float n = 1.0 - abs(vnoise(p) * 2.0 - 1.0);
    sum += amp * n * n;
    p = ROT * p * 2.02;
    amp *= 0.5;
  }
  return sum;
}

// Cratera com sistema de raios: mancha clara com estrias saindo dela. É albedo
// puro, não relevo — a ejeta é material claro depositado, não uma elevação. Por
// isso entra só na cor, e não na função de altura (que é avaliada 3x por pixel).
float rayMask(vec3 n) {
  if (uRayStrength < 0.001) return 0.0;
  vec3 c = normalize(uRayDir);
  float d = acos(clamp(dot(n, c), -1.0, 1.0));
  if (d > uRayReach) return 0.0;

  vec3 ref = abs(c.y) < 0.95 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 t = normalize(cross(ref, c));
  vec3 b = cross(c, t);
  float ang = atan(dot(n, b), dot(n, t));

  // O ruído no ângulo quebra a simetria: raios igualmente espaçados denunciam
  // a fórmula na hora.
  float rays = 0.5 + 0.5 * sin(ang * uRayCount + (fbm3(n * 5.0) - 0.5) * 9.0);
  rays = pow(rays, 3.0);

  float core = 1.0 - smoothstep(0.0, uRayCore, d);
  float falloff = 1.0 - smoothstep(uRayCore, uRayReach, d);
  return clamp(core + rays * falloff * 0.7, 0.0, 1.0);
}

// Peso elíptico de uma feição em lat/lon: serve tanto para uma tempestade
// (elipse larga, nível alto) quanto para um cânion (elipse fina e comprida,
// nível baixo). O ruído na borda tira a cara de adesivo da elipse pura.
float spotMask(vec3 n) {
  if (uSpotStrength < 0.001) return 0.0;
  float lat = asin(clamp(n.y, -1.0, 1.0));
  float lon = atan(n.z, n.x);
  float dlon = lon - uSpotLon;
  dlon = atan(sin(dlon), cos(dlon));
  float jitter = (fbm3(n * 9.0 + uSeed) - 0.5) * 0.35;
  float e = length(vec2(dlon / uSpotW, (lat - uSpotLat) / uSpotH)) + jitter;
  return 1.0 - smoothstep(0.55, 1.0, e);
}

// n é unitário: a frequência do ruído fica igual em todos os planetas,
// independente do raio de cada um.
float height(vec3 n) {
  vec3 q = n * uScale + uSeed;
  float h = mix(fbm(q), ridge(q), uRidged);

  if (uBands > 0.001) {
    // As faixas são latitude deformada por ruído. O ponto de amostragem é
    // achatado — baixa frequência na longitude, alta na latitude — para as
    // estruturas saírem esticadas no sentido do escoamento. Ruído isotrópico
    // aqui daria manchas redondas, não os rolos de um gigante gasoso.
    vec3 sq = vec3(q.x * 0.4, q.y * 2.0, q.z * 0.4);
    float warp = (fbm(sq) - 0.5) * uBandWarp + (fbm3(sq * 3.1) - 0.5) * uBandWarp * 0.4;
    float flow = 0.5 + 0.5 * sin((n.y * uBandFreq + warp) * 3.14159);
    flow = mix(flow, flow * 0.65 + fbm3(sq * 5.0) * 0.7, uMottle);
    h = mix(h, flow, uBands);
  }

  // Vórtice polar: anéis concêntricos apertando em direção ao polo. É a feição
  // que identifica o gigante anelado de relance.
  if (uVortex > 0.001) {
    float polar = smoothstep(0.66, 0.98, abs(n.y));
    float d = 1.0 - abs(n.y);
    float swirl = 0.5 + 0.5 * sin(d * uVortexFreq + (fbm3(q * 0.9) - 0.5) * 2.5);
    h = mix(h, swirl, polar * uVortex);
  }

  float spot = spotMask(n);
  h = mix(h, uSpotLevel, spot * uSpotStrength);

  return clamp((h - 0.5) * uContrast + 0.5, 0.0, 1.0);
}

vec3 albedo(float h) {
  vec3 c = mix(uLow, uMid, smoothstep(0.26, 0.50, h));
  c = mix(c, uHigh, smoothstep(0.48, 0.70, h));
  c = mix(c, uPeak, smoothstep(0.68, 0.90, h));
  float lum = dot(c, vec3(0.2126, 0.7152, 0.0722));
  return mix(c, vec3(lum), uDesat);
}

void main() {
  vec3 nObj = normalize(vObj);
  float h0 = height(nObj);

  // Gradiente da altura em duas direções tangentes -> normal perturbada.
  vec3 ref = abs(nObj.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0);
  vec3 tangent = normalize(cross(ref, nObj));
  vec3 bitangent = cross(nObj, tangent);
  float eps = 0.015;
  float hT = height(normalize(nObj + tangent * eps));
  float hB = height(normalize(nObj + bitangent * eps));

  float water = uOcean > 0.001 ? step(h0, uOcean) : 0.0;
  float relief = uRelief * (1.0 - water * 0.94);
  vec3 bumped = normalize(nObj - (tangent * (hT - h0) + bitangent * (hB - h0)) * relief / eps);

  vec3 N = normalize(vToWorld * bumped);
  vec3 Ng = normalize(vToWorld * nObj);
  vec3 V = normalize(cameraPosition - vWorld);
  vec3 L = normalize(uSunPos - vWorld);

  vec3 color = albedo(h0);
  color = mix(color, uLow * 0.55, water);
  color = mix(color, uSpotColor, spotMask(nObj) * uSpotStrength * 0.9);
  color = mix(color, uRayColor, rayMask(nObj) * uRayStrength);

  float ndl = dot(N, L);
  float diffuse = smoothstep(-0.18, 0.32, ndl);
  vec3 lit = color * (uAmbient + uSunColor * diffuse);

  if (water > 0.5) {
    vec3 halfway = normalize(L + V);
    lit += uSunColor * pow(max(dot(N, halfway), 0.0), 70.0) * uSpecular * smoothstep(0.0, 0.25, ndl);
  }

  // Atmosfera: crescente fino só na borda voltada para o Sol, não um halo em
  // volta do planeta inteiro. É a diferença entre parecer foto e parecer adesivo.
  float fresnel = pow(1.0 - clamp(dot(Ng, V), 0.0, 1.0), uRimPower);
  float sunSide = smoothstep(-0.45, 0.35, dot(Ng, L));
  lit += uRim * fresnel * sunSide * uRimStrength;

  gl_FragColor = vec4(lit, 1.0);
}
`

const DEFAULTS = {
  scale: 2.6,
  ridged: 0.5,
  relief: 0.03,
  contrast: 1.35,
  bands: 0,
  bandFreq: 8,
  bandWarp: 2,
  mottle: 0.3,
  vortex: 0,
  vortexFreq: 60,
  ocean: 0,
  specular: 0,
  desat: 0.2,
  rimPower: 3.2,
  rimStrength: 0.85,
  // Por padrão a atmosfera usa a cor da seção. Quando o planeta não puxa mais
  // para essa cor, dá para separar: o HUD segue com a sua, a borda com a física.
  rimColor: null,
  spot: 0,
  spotLevel: 0.86,
  spotColor: '#b8532e',
  spotLat: -0.3,
  spotLon: 1.1,
  spotW: 0.55,
  spotH: 0.16,
  ray: 0,
  rayColor: '#f2ead6',
  rayDir: [0.35, -0.15, 0.92],
  rayCore: 0.06,
  rayReach: 0.55,
  rayCount: 14,
}

export function makePlanetMaterial(cfg) {
  const s = { ...DEFAULTS, ...(cfg.surface || {}) }
  const pal = cfg.palette

  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uLow: { value: new THREE.Color(pal[0]) },
      uMid: { value: new THREE.Color(pal[1]) },
      uHigh: { value: new THREE.Color(pal[2]) },
      uPeak: { value: new THREE.Color(pal[3]) },
      uRim: { value: new THREE.Color(s.rimColor ?? cfg.glow) },
      uAmbient: { value: new THREE.Color(0.055, 0.075, 0.12) },
      uSunColor: { value: new THREE.Color(1.02, 0.95, 0.86) },
      uSunPos: { value: new THREE.Vector3(0, 0, 0) },
      uSpotColor: { value: new THREE.Color(s.spotColor) },
      uScale: { value: s.scale },
      uSeed: { value: cfg.seed * 7.13 },
      uRidged: { value: s.ridged },
      uRelief: { value: s.relief },
      uContrast: { value: s.contrast },
      uBands: { value: s.bands },
      uBandFreq: { value: s.bandFreq },
      uBandWarp: { value: s.bandWarp },
      uMottle: { value: s.mottle },
      uVortex: { value: s.vortex },
      uVortexFreq: { value: s.vortexFreq },
      uOcean: { value: s.ocean },
      uSpecular: { value: s.specular },
      uDesat: { value: s.desat },
      uRimPower: { value: s.rimPower },
      uRimStrength: { value: s.rimStrength },
      uSpotStrength: { value: s.spot },
      uSpotLevel: { value: s.spotLevel },
      uSpotLat: { value: s.spotLat },
      uSpotLon: { value: s.spotLon },
      uSpotW: { value: s.spotW },
      uSpotH: { value: s.spotH },
      uRayColor: { value: new THREE.Color(s.rayColor) },
      uRayDir: { value: new THREE.Vector3(...s.rayDir) },
      uRayStrength: { value: s.ray },
      uRayCore: { value: s.rayCore },
      uRayReach: { value: s.rayReach },
      uRayCount: { value: s.rayCount },
    },
  })
}

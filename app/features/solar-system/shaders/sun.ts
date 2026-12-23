import { noiseChunk, worldVertexShader } from "./common";

export const sunVertexShader = worldVertexShader;

/** Photosphere with animated granulation and limb darkening; values > 1 feed the bloom pass. */
export const sunFragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uHasMap;
  uniform float uTime;
  uniform float uIntensity;
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;
  ${noiseChunk}
  void main() {
    vec3 normal = normalize(vWorldNormal);
    vec3 toCamera = normalize(cameraPosition - vWorldPosition);
    float facing = max(dot(normal, toCamera), 0.0);
    float turbulence = fbm(normal * 6.0 + vec3(0.0, uTime * 0.04, uTime * 0.03));
    float granules = fbm(normal * 22.0 - vec3(uTime * 0.08));
    vec2 uv = vUv + vec2(uTime * 0.0015 + (turbulence - 0.5) * 0.01, (turbulence - 0.5) * 0.008);
    vec3 base = uHasMap > 0.5 ? texture2D(uMap, uv).rgb : vec3(1.0, 0.62, 0.22);
    vec3 color = base * (0.85 + turbulence * 0.5) + vec3(1.0, 0.55, 0.12) * granules * 0.25;
    float limb = mix(0.55, 1.0, pow(facing, 0.45));
    color *= limb;
    color += vec3(1.0, 0.45, 0.1) * pow(1.0 - facing, 3.0) * 0.6;
    gl_FragColor = vec4(color * uIntensity, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const coronaVertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/** Soft corona on a camera-facing quad, with slowly shifting streamers. */
export const coronaFragmentShader = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uIntensity;
  varying vec2 vUv;
  ${noiseChunk}
  void main() {
    vec2 centered = vUv - 0.5;
    float distanceFromCenter = length(centered) * 2.0;
    float angle = atan(centered.y, centered.x);
    float streamers = fbm(vec3(cos(angle) * 2.5, sin(angle) * 2.5, uTime * 0.05));
    float falloff = exp(-max(distanceFromCenter - 0.22, 0.0) * (5.0 - streamers * 2.2));
    float alpha = falloff * smoothstep(1.0, 0.6, distanceFromCenter);
    gl_FragColor = vec4(uColor * alpha * uIntensity, 1.0);
  }
`;

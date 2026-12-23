import { noiseChunk } from "./common";

export const starVertexShader = /* glsl */ `
  attribute float aSize;
  attribute float aPhase;
  attribute vec3 aColor;
  uniform float uTime;
  uniform float uPixelRatio;
  uniform float uTwinkle;
  varying vec3 vColor;
  varying float vBrightness;
  void main() {
    vColor = aColor;
    vBrightness = 1.0 - uTwinkle * 0.35 * (0.5 + 0.5 * sin(uTime * (0.6 + aPhase) + aPhase * 12.0));
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_PointSize = aSize * uPixelRatio;
    gl_Position = projectionMatrix * mvPosition;
  }
`;

export const starFragmentShader = /* glsl */ `
  varying vec3 vColor;
  varying float vBrightness;
  void main() {
    float d = length(gl_PointCoord - 0.5);
    float core = smoothstep(0.5, 0.0, d);
    float alpha = core * core;
    if (alpha < 0.01) discard;
    gl_FragColor = vec4(vColor * vBrightness * alpha, alpha);
  }
`;

export const nebulaVertexShader = /* glsl */ `
  varying vec3 vDirection;
  void main() {
    vDirection = normalize(position);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/** Distant, faint procedural nebulae layered over the Milky Way backdrop. */
export const nebulaFragmentShader = /* glsl */ `
  uniform float uIntensity;
  varying vec3 vDirection;
  ${noiseChunk}
  void main() {
    vec3 p = vDirection * 2.2;
    float clouds = fbm(p + fbm(p * 1.7) * 1.4);
    float mask = smoothstep(0.48, 0.85, clouds);
    float accents = smoothstep(0.55, 0.9, fbm(p * 2.3 + 7.1));
    vec3 purple = vec3(0.35, 0.18, 0.62);
    vec3 blue = vec3(0.10, 0.25, 0.62);
    vec3 pink = vec3(0.62, 0.16, 0.42);
    vec3 color = mix(blue, purple, clouds) * mask + pink * accents * mask * 0.8;
    gl_FragColor = vec4(color * uIntensity, 1.0);
    #include <colorspace_fragment>
  }
`;

import { worldVertexShader } from "./common";

export const planetVertexShader = worldVertexShader;

/**
 * Lit planet surface: Lambert lighting from the Sun's position, optional night
 * lights, ocean glint, atmospheric rim, and an analytic shadow cast by a ring
 * system (ray from the fragment toward the Sun intersected with the ring plane).
 */
export const planetFragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform sampler2D uNightMap;
  uniform sampler2D uRingMap;
  uniform float uHasMap;
  uniform float uHasNight;
  uniform float uHasRings;
  uniform float uSpecular;
  uniform vec3 uBaseColor;
  uniform vec3 uSunPosition;
  uniform vec3 uCenter;
  uniform float uRadius;
  uniform vec3 uRingNormal;
  uniform float uRingInner;
  uniform float uRingOuter;
  uniform vec3 uRimColor;
  uniform float uRimStrength;
  uniform float uHighlight;
  uniform float uAmbient;

  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;

  void main() {
    vec3 normal = normalize(vWorldNormal);
    vec3 toSun = normalize(uSunPosition - vWorldPosition);
    vec3 toCamera = normalize(cameraPosition - vWorldPosition);
    float ndl = dot(normal, toSun);
    float light = clamp(ndl * 1.04 + 0.02, 0.0, 1.0);

    if (uHasRings > 0.5) {
      float denom = dot(toSun, uRingNormal);
      if (abs(denom) > 1e-4) {
        float t = dot(uCenter - vWorldPosition, uRingNormal) / denom;
        if (t > 0.0) {
          vec3 hit = vWorldPosition + toSun * t;
          float r = length(hit - uCenter) / uRadius;
          if (r > uRingInner && r < uRingOuter) {
            float density = texture2D(uRingMap, vec2((r - uRingInner) / (uRingOuter - uRingInner), 0.5)).a;
            light *= 1.0 - density * 0.82;
          }
        }
      }
    }

    vec3 albedo = uHasMap > 0.5 ? texture2D(uMap, vUv).rgb : uBaseColor;
    vec3 color = albedo * (light * 1.25 + uAmbient);

    if (uHasNight > 0.5) {
      vec3 cityLights = texture2D(uNightMap, vUv).rgb;
      color += cityLights * smoothstep(0.08, -0.18, ndl) * 1.6;
    }

    if (uSpecular > 0.0) {
      float ocean = smoothstep(0.02, 0.12, albedo.b - albedo.r);
      vec3 halfVector = normalize(toSun + toCamera);
      float glint = pow(max(dot(normal, halfVector), 0.0), 60.0);
      color += vec3(1.0, 0.92, 0.8) * glint * ocean * uSpecular * light;
    }

    float fresnel = pow(1.0 - max(dot(normal, toCamera), 0.0), 3.0);
    color += uRimColor * fresnel * uRimStrength * smoothstep(-0.25, 0.45, ndl);
    color += vec3(0.35, 0.55, 1.0) * fresnel * uHighlight * 0.6;

    gl_FragColor = vec4(color, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const cloudFragmentShader = /* glsl */ `
  uniform sampler2D uMap;
  uniform vec3 uSunPosition;
  uniform float uOpacity;
  varying vec2 vUv;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPosition;
  void main() {
    vec3 normal = normalize(vWorldNormal);
    vec3 toSun = normalize(uSunPosition - vWorldPosition);
    float light = clamp(dot(normal, toSun) * 1.05 + 0.03, 0.0, 1.0);
    float density = texture2D(uMap, vUv).r;
    gl_FragColor = vec4(vec3(1.0) * (light * 1.15 + 0.015), density * uOpacity);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

/**
 * Atmospheric halo on a back-facing shell. Intensity depends on the impact
 * parameter of the view ray relative to the planet and shell radii, so the
 * glow hugs the limb and fades smoothly to zero at the shell edge.
 */
export const atmosphereFragmentShader = /* glsl */ `
  uniform vec3 uColor;
  uniform vec3 uSunPosition;
  uniform vec3 uCenter;
  uniform float uRadius;
  uniform float uShellRadius;
  uniform float uIntensity;
  varying vec3 vWorldPosition;
  void main() {
    vec3 rayDirection = normalize(vWorldPosition - cameraPosition);
    float closestT = dot(uCenter - cameraPosition, rayDirection);
    vec3 closest = cameraPosition + rayDirection * closestT;
    float impact = length(closest - uCenter);
    float x = clamp((impact - uRadius) / (uShellRadius - uRadius), 0.0, 1.0);
    float glow = pow(1.0 - x, 2.4);
    vec3 surfaceNormal = normalize(closest - uCenter);
    float lit = smoothstep(-0.35, 0.55, dot(surfaceNormal, normalize(uSunPosition - closest)));
    gl_FragColor = vec4(uColor * glow * lit * uIntensity, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const ringVertexShader = /* glsl */ `
  varying vec2 vLocal;
  varying vec3 vWorldPosition;
  void main() {
    vLocal = position.xy;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

/** Saturn's rings: density/color from the ring map, lit by the Sun, shadowed by the planet. */
export const ringFragmentShader = /* glsl */ `
  uniform sampler2D uRingMap;
  uniform float uInner;
  uniform float uOuter;
  uniform vec3 uSunPosition;
  uniform vec3 uCenter;
  uniform float uPlanetRadius;
  uniform vec3 uNormal;
  varying vec2 vLocal;
  varying vec3 vWorldPosition;
  void main() {
    float r = length(vLocal);
    float u = (r - uInner) / (uOuter - uInner);
    if (u < 0.0 || u > 1.0) discard;
    vec4 sampleColor = texture2D(uRingMap, vec2(u, 0.5));
    vec3 toSun = normalize(uSunPosition - vWorldPosition);
    vec3 toCamera = normalize(cameraPosition - vWorldPosition);
    float sunSide = dot(uNormal, toSun);
    float viewSide = dot(uNormal, toCamera);
    float light = 0.45 + 0.55 * abs(sunSide);
    if (sunSide * viewSide < 0.0) light *= 0.42; // seeing the unlit face: only scattered light

    vec3 toCenter = uCenter - vWorldPosition;
    float along = dot(toCenter, toSun);
    if (along > 0.0) {
      float distanceToRay = length(toCenter - toSun * along);
      light *= mix(0.06, 1.0, smoothstep(uPlanetRadius * 0.97, uPlanetRadius * 1.03, distanceToRay));
    }
    gl_FragColor = vec4(sampleColor.rgb * light * 1.1, sampleColor.a * 0.96);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

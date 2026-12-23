import { CanvasTexture, RepeatWrapping, SRGBColorSpace, type Texture } from "three";

export type ProceduralStyle = "rocky" | "banded" | "smooth" | "icy" | "volcanic";

export interface ProceduralSpec {
  style: ProceduralStyle;
  palette: readonly string[];
  seed?: number;
}

function mulberry32(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Small 3D value noise; sampling on a cylinder makes textures wrap seamlessly. */
function createNoise3D(seed: number) {
  const random = mulberry32(seed);
  const size = 256;
  const permutation = new Uint8Array(size * 2);
  const values = new Float32Array(size);
  for (let i = 0; i < size; i += 1) {
    permutation[i] = i;
    values[i] = random();
  }
  for (let i = size - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const tmp = permutation[i];
    permutation[i] = permutation[j];
    permutation[j] = tmp;
  }
  for (let i = 0; i < size; i += 1) permutation[i + size] = permutation[i];

  const hash = (x: number, y: number, z: number) =>
    values[permutation[permutation[permutation[x & 255] + (y & 255)] + (z & 255)]];
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  return (x: number, y: number, z: number) => {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const zi = Math.floor(z);
    const xf = smooth(x - xi);
    const yf = smooth(y - yi);
    const zf = smooth(z - zi);
    const c000 = hash(xi, yi, zi);
    const c100 = hash(xi + 1, yi, zi);
    const c010 = hash(xi, yi + 1, zi);
    const c110 = hash(xi + 1, yi + 1, zi);
    const c001 = hash(xi, yi, zi + 1);
    const c101 = hash(xi + 1, yi, zi + 1);
    const c011 = hash(xi, yi + 1, zi + 1);
    const c111 = hash(xi + 1, yi + 1, zi + 1);
    return lerp(
      lerp(lerp(c000, c100, xf), lerp(c010, c110, xf), yf),
      lerp(lerp(c001, c101, xf), lerp(c011, c111, xf), yf),
      zf,
    );
  };
}

function hexToRgb(hex: string): [number, number, number] {
  const value = Number.parseInt(hex.replace("#", ""), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function samplePalette(palette: readonly [number, number, number][], t: number) {
  const clamped = Math.min(0.9999, Math.max(0, t));
  const scaled = clamped * (palette.length - 1);
  const index = Math.floor(scaled);
  const frac = scaled - index;
  const a = palette[index];
  const b = palette[Math.min(index + 1, palette.length - 1)];
  return [a[0] + (b[0] - a[0]) * frac, a[1] + (b[1] - a[1]) * frac, a[2] + (b[2] - a[2]) * frac];
}

/** Generates an equirectangular surface texture on a 2D canvas. */
export function createProceduralTexture(spec: ProceduralSpec, width = 512): Texture {
  const height = width / 2;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  if (!context) return texture;

  const noise = createNoise3D(spec.seed ?? spec.palette.join("").length * 97 + 13);
  const palette = spec.palette.map(hexToRgb);
  const image = context.createImageData(width, height);
  const fbm = (x: number, y: number, z: number, octaves: number) => {
    let amplitude = 0.5;
    let frequency = 1;
    let sum = 0;
    for (let o = 0; o < octaves; o += 1) {
      sum += amplitude * noise(x * frequency, y * frequency, z * frequency);
      amplitude *= 0.5;
      frequency *= 2.03;
    }
    return sum;
  };

  for (let py = 0; py < height; py += 1) {
    const v = py / height;
    for (let px = 0; px < width; px += 1) {
      const angle = (px / width) * Math.PI * 2;
      const cx = Math.cos(angle) * 2;
      const cz = Math.sin(angle) * 2;
      let t: number;
      switch (spec.style) {
        case "banded": {
          const turbulence = fbm(cx, v * 6, cz, 4) * 0.35;
          t = 0.5 + 0.5 * Math.sin((v + turbulence * 0.15) * Math.PI * 18 + fbm(cx * 0.5, v * 2, cz * 0.5, 2) * 4);
          break;
        }
        case "smooth":
          t = 0.35 + 0.3 * Math.sin(v * Math.PI * 6) * 0.3 + fbm(cx * 0.6, v * 3, cz * 0.6, 3) * 0.5;
          break;
        case "icy": {
          const cracks = Math.abs(fbm(cx * 3, v * 8, cz * 3, 4) - 0.5);
          t = 0.55 + fbm(cx, v * 3, cz, 3) * 0.4 - (cracks < 0.02 ? 0.4 : 0);
          break;
        }
        case "volcanic": {
          const spots = fbm(cx * 4, v * 10, cz * 4, 3);
          t = spots > 0.62 ? 0.95 : 0.3 + fbm(cx * 1.5, v * 4, cz * 1.5, 4) * 0.6;
          break;
        }
        default:
          t = fbm(cx * 1.5, v * 4, cz * 1.5, 5) * 1.25 - 0.1;
      }
      const [r, g, b] = samplePalette(palette, t);
      const offset = (py * width + px) * 4;
      image.data[offset] = r;
      image.data[offset + 1] = g;
      image.data[offset + 2] = b;
      image.data[offset + 3] = 255;
    }
  }
  context.putImageData(image, 0, 0);
  texture.needsUpdate = true;
  return texture;
}

/** Fallback ring texture: radial strip whose alpha encodes ring density. */
export function createProceduralRingTexture(): Texture {
  const width = 512;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = 4;
  const context = canvas.getContext("2d");
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  if (!context) return texture;
  const random = mulberry32(42);
  for (let x = 0; x < width; x += 1) {
    const u = x / width;
    const cassiniDivision = u > 0.62 && u < 0.67;
    const base = 0.35 + 0.5 * Math.sin(u * 40) * 0.3 + random() * 0.25;
    const alpha = cassiniDivision ? 0.05 : Math.min(0.95, base * (u < 0.15 ? 0.4 : 1));
    const shade = 180 + Math.floor(random() * 50);
    context.fillStyle = `rgba(${shade}, ${shade - 15}, ${shade - 40}, ${alpha})`;
    context.fillRect(x, 0, 1, 4);
  }
  texture.needsUpdate = true;
  return texture;
}

import { useEffect, useRef, useState } from "react";
import {
  LinearFilter,
  LinearMipmapLinearFilter,
  NoColorSpace,
  SRGBColorSpace,
  type Texture,
  TextureLoader,
} from "three";

import { assetUrl } from "~/lib/assets";

import {
  createProceduralRingTexture,
  createProceduralTexture,
  type ProceduralSpec,
} from "../utils/procedural-textures";

type TextureKind = "color" | "data";

interface CacheEntry {
  promise: Promise<Texture>;
  texture: Texture | null;
  refs: number;
  disposeTimer: ReturnType<typeof setTimeout> | null;
}

/**
 * Reference-counted texture cache. Textures are disposed (GPU memory freed)
 * shortly after the last component using them unmounts; the grace period lets
 * quick route changes reuse them without re-downloading.
 */
const cache = new Map<string, CacheEntry>();
const DISPOSE_DELAY_MS = 20_000;
/** Paths with this prefix are generated procedurally instead of downloaded. */
export const PROCEDURAL_PREFIX = "procedural:";
const loader = new TextureLoader();
const fallbackListeners = new Set<(path: string) => void>();

export function onTextureFallback(listener: (path: string) => void): () => void {
  fallbackListeners.add(listener);
  return () => fallbackListeners.delete(listener);
}

export type FallbackSpec = ProceduralSpec | "ring";

function createFallback(spec: FallbackSpec): Texture {
  return spec === "ring" ? createProceduralRingTexture() : createProceduralTexture(spec);
}

function acquire(path: string, kind: TextureKind, fallback: FallbackSpec): CacheEntry {
  const key = `${kind}:${path}`;
  const existing = cache.get(key);
  if (existing) {
    existing.refs += 1;
    if (existing.disposeTimer) {
      clearTimeout(existing.disposeTimer);
      existing.disposeTimer = null;
    }
    return existing;
  }
  const source: Promise<Texture> = path.startsWith(PROCEDURAL_PREFIX)
    ? Promise.resolve(createFallback(fallback))
    : loader
      .loadAsync(assetUrl(path))
      .then((texture) => {
        texture.colorSpace = kind === "color" ? SRGBColorSpace : NoColorSpace;
        texture.anisotropy = 4;
        texture.minFilter = LinearMipmapLinearFilter;
        texture.magFilter = LinearFilter;
        return texture;
      })
      .catch(() => {
        fallbackListeners.forEach((listener) => listener(path));
        return createFallback(fallback);
      });
  const entry: CacheEntry = {
    texture: null,
    refs: 1,
    disposeTimer: null,
    promise: source.then((texture) => {
      entry.texture = texture;
      return texture;
    }),
  };
  cache.set(key, entry);
  return entry;
}

function release(path: string, kind: TextureKind) {
  const key = `${kind}:${path}`;
  const entry = cache.get(key);
  if (!entry) return;
  entry.refs -= 1;
  if (entry.refs > 0) return;
  entry.disposeTimer = setTimeout(() => {
    entry.texture?.dispose();
    cache.delete(key);
  }, DISPOSE_DELAY_MS);
}

/**
 * Loads a texture without suspending the scene: the caller renders with a base
 * color until the image is ready, then swaps it in. Falls back to a procedural
 * texture if the file cannot be loaded.
 */
export function useManagedTexture(
  path: string | undefined,
  fallback: FallbackSpec,
  kind: TextureKind = "color",
): Texture | null {
  const [texture, setTexture] = useState<Texture | null>(() => {
    if (!path) return null;
    return cache.get(`${kind}:${path}`)?.texture ?? null;
  });
  const fallbackRef = useRef(fallback);
  fallbackRef.current = fallback;

  useEffect(() => {
    if (!path) {
      setTexture(null);
      return;
    }
    let active = true;
    const entry = acquire(path, kind, fallbackRef.current);
    if (entry.texture) setTexture(entry.texture);
    entry.promise.then((loaded) => {
      if (active) setTexture(loaded);
    });
    return () => {
      active = false;
      release(path, kind);
    };
  }, [path, kind]);

  return texture;
}

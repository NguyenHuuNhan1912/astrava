let cachedSupport: boolean | null = null;

/** Detects whether the browser can create a WebGL (preferably WebGL2) context. */
export function detectWebGLSupport(): boolean {
  if (cachedSupport !== null) return cachedSupport;
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    const context =
      canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    cachedSupport = context !== null;
    if (context && "getExtension" in context) {
      context.getExtension("WEBGL_lose_context")?.loseContext();
    }
  } catch {
    cachedSupport = false;
  }
  return cachedSupport;
}

export type QualityTier = "high" | "medium" | "low";

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number;
}

/** A conservative first guess at the rendering tier for this device. */
export function detectInitialQuality(): QualityTier {
  if (typeof window === "undefined") return "medium";
  const nav: NavigatorWithMemory = navigator;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const smallScreen = Math.min(window.innerWidth, window.innerHeight) < 600;
  const cores = nav.hardwareConcurrency ?? 4;
  const memory = nav.deviceMemory ?? 8;
  if ((coarse && smallScreen) || cores <= 4 || memory <= 4) return "low";
  if (coarse || cores <= 6) return "medium";
  return "high";
}

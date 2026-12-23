import type { QualityTier } from "~/lib/webgl";

export interface QualityProfile {
  dpr: [number, number];
  bloom: boolean;
  segments: number;
  starCount: number;
  asteroidCount: number;
  antialias: boolean;
}

export const QUALITY_PROFILES: Record<QualityTier, QualityProfile> = {
  high: { dpr: [1, 2], bloom: true, segments: 96, starCount: 9000, asteroidCount: 1800, antialias: true },
  medium: { dpr: [1, 1.5], bloom: true, segments: 64, starCount: 6000, asteroidCount: 900, antialias: true },
  low: { dpr: [0.75, 1], bloom: false, segments: 40, starCount: 3000, asteroidCount: 350, antialias: false },
};

export const QUALITY_ORDER: readonly QualityTier[] = ["low", "medium", "high"];

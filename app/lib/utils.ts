import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** True when the keyboard event target is an editable element. */
export function isEditableTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    target.isContentEditable ||
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT"
  );
}

export function isTouchDevice(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(pointer: coarse)").matches;
}

/** Pick a random element different from `exclude` when possible. */
export function pickRandom<T>(items: readonly T[], exclude?: T): T | undefined {
  if (items.length === 0) return undefined;
  const pool = items.length > 1 && exclude !== undefined
    ? items.filter((item) => item !== exclude)
    : items;
  return pool[Math.floor(Math.random() * pool.length)];
}

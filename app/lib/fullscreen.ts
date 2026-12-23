export function isFullscreenSupported(): boolean {
  return typeof document !== "undefined" && document.fullscreenEnabled === true;
}

export function isFullscreenActive(): boolean {
  return typeof document !== "undefined" && document.fullscreenElement !== null;
}

export async function toggleFullscreen(): Promise<void> {
  if (isFullscreenActive()) {
    await document.exitFullscreen();
  } else {
    await document.documentElement.requestFullscreen();
  }
}

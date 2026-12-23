/** Resolves a path inside /public against the configured base URL. */
export function assetUrl(path: string): string {
  const base = import.meta.env.BASE_URL;
  return `${base.endsWith("/") ? base : `${base}/`}${path.replace(/^\//, "")}`;
}

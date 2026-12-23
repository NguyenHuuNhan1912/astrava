import type { Config } from "@react-router/dev/config";

export default {
  // Client-side rendering only (SPA mode). The root route is pre-rendered
  // into build/client/index.html at build time, so the output can be served
  // from any static host.
  ssr: false,
} satisfies Config;

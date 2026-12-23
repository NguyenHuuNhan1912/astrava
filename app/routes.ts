import { index, layout, route, type RouteConfig } from "@react-router/dev/routes";

export default [
  layout("routes/shell.tsx", [
    index("routes/explore.tsx"),
    route("solar-system", "routes/solar-system.tsx"),
    route("solar-system/compare", "routes/compare.tsx"),
    route("solar-system/:bodyId", "routes/body-detail.tsx"),
    route("universe", "routes/universe.tsx"),
    route("universe/:categoryId", "routes/universe-category.tsx"),
    route("missions", "routes/missions.tsx"),
    route("about", "routes/about.tsx"),
    route("*", "routes/not-found.tsx"),
  ]),
] satisfies RouteConfig;

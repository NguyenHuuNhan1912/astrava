# Space Explorer

An interactive 3D astronomy experience: fly through a real-time model of the solar
system, open any planet in detail, compare planets, browse the wider universe and
follow landmark space missions, in ten languages.

It is a static single-page app (React Router framework mode with `ssr: false`). It
has no backend, so it can be hosted on any static file host.

## Requirements

- Node.js 20.19+ (22 or 24 recommended)
- npm
- A browser with WebGL. The app shows a fallback message when WebGL is unavailable.

## Commands

```bash
npm install          # install dependencies
npm run dev          # dev server with HMR at http://localhost:5173
npm run typecheck    # generate route types and run tsc
npm run lint         # ESLint
npm run i18n:check   # check that every language matches the English keys
npm run check        # typecheck + lint + i18n:check
npm run build        # production build to build/client
npm run preview      # serve the production build locally
```

## Deployment

`npm run build` writes a static site to `build/client`. Serve it from any static host
and set up a fallback so that unknown paths serve `index.html` (client-side routing).

With Docker (nginx, SPA fallback included):

```bash
docker build -t space-explorer .
docker run -p 8080:80 space-explorer
```

## Project structure

```
app/
  root.tsx, routes.ts        app shell and route config
  routes/                    one module per page (thin, composes features)
  features/
    solar-system/            3D scene: components, shaders, orbit maths, camera, HUD
    planets/                 planet/moon data, info panel, stat grids
    comparison/              charts, true-size strip, data table
    universe/                universe categories and objects
    missions/                curated mission data, timeline, dialog
    search/                  global search index and Ctrl/Cmd+K dialog
    facts/                   astronomy facts card
    internationalization/    i18next setup and locale-aware formatters
  components/                shared UI (shadcn/Radix), navigation, layout
  stores/                    Zustand stores (settings are persisted)
  hooks/, lib/, types/
public/
  locales/<lng>/<ns>.json    translations (en, vi, zh-CN, es, fr, de, ja, ko, pt, hi)
  textures/, images/         planet textures and astronomy imagery
```

## Data and accuracy

- Planetary values come from the NASA Planetary Fact Sheet. Planet positions are
  computed from NASA JPL J2000 Keplerian elements, starting from today's date.
- Distances and sizes in the 3D scene are compressed so that every planet stays
  visible. The UI labels the scene as not to scale.
- Moon counts are as of March 2025. Mission statuses are a curated snapshot
  (dated in the UI), not live telemetry.

## Credits

- Planet textures: [Solar System Scope](https://www.solarsystemscope.com/textures/),
  based on NASA data, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
- Astronomy images: NASA, ESA, CSA, STScI, JPL-Caltech, SDO and the Space Science
  Institute, via the [NASA Image and Video Library](https://images.nasa.gov/).

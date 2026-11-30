# Coding rules

These rules apply to every file under `src/`. `npm run verify` enforces them: `astro check`, `eslint` (R2, R3, R4, magic numbers), `scripts/check-rules.mjs` (R1 URLs and colours, R2 grep), and `astro build`.

## Rules

**R1. No hard-coded values.** Magic numbers, repeated strings, URLs, routes, breakpoints, storage keys, DOM selectors, timings and copy used by scripts live in `src/constants/*`, `src/data` or config.
- Good: `import { FLOW_STEP_MS } from '@/constants/timing'` then `n * FLOW_STEP_MS`.
- Bad: `n * 1300` in a component, or `localStorage.getItem('theme')` inline.
- Exceptions: CSS in `src/styles/global.css` (tokens) and `src/styles/flow.css` (flow figure, documented off-token colours); `FLOW_PACKET_FILL` in `src/constants/flow.ts`. Number literals 0, 1, 2, -1 are allowed.

**R2. No relative parent imports.** Use the `@/` alias (tsconfig `paths` and the Vite alias in `astro.config.mjs`).
- Good: `import { portfolioData } from '@/data/portfolio'`
- Bad: `import { portfolioData } from '../../data/portfolio'`
- Same-folder `./x` is allowed only for a file's own sibling, but prefer `@/`.

**R3. Shared logic lives in one module.** Copy-pasting a function across files is not allowed. See the common/utils rule below.
- Good: `clamp` in `src/common/math.ts`, imported everywhere.
- Bad: the same `clamp` written in two components.

**R4. Dependency rule points inward.** See the table below. Enforced by `eslint-plugin-boundaries`.
- Good: `components/Hero.astro` imports `@/application/projects`.
- Bad: `application/projects.ts` imports `@/data/portfolio` (the data must be passed in as an argument).

**R5. Karpathy guidelines.** Think before coding, keep it simple, make surgical changes, and state the success check before you start.
- Good: a change touches only the files the task names, and you run `npm run verify` afterwards.
- Bad: reformatting unrelated files, or adding an abstraction nothing uses yet.

## Folder map

| Folder | Holds | Ring |
| --- | --- | --- |
| `src/domain` | Entity and value types (`types.ts`). No runtime deps. | domain |
| `src/application` | Pure selectors that take `PortfolioData` as an argument. | application |
| `src/data` | Content (`portfolio.ts`, `flows.ts`), the data adapter. | infrastructure |
| `src/constants` | Named constants: routes, storage keys, timings, breakpoints, flow metrics, copy. | constants |
| `src/common` | Context-free helpers (`math.ts`). | shared |
| `src/utils` | Domain-aware helpers (flow layout, routes, reduced-motion hook). | shared |
| `src/components` | Astro components and React islands (`flow/`). | presentation |
| `src/layouts` | Page shells (`BaseLayout.astro`). | presentation |
| `src/pages` | Routes (`index.astro`, `work/[slug].astro`, `404.astro`). | presentation |
| `src/styles` | Global CSS tokens and component CSS. | presentation |

## Dependency table

Read as "row may import column". `yes` means allowed.

| from \ to | domain | constants | common | application | utils | data | components/layouts/pages |
| --- | --- | --- | --- | --- | --- | --- | --- |
| domain | - | no | no | no | no | no | no |
| constants | no | - | no | no | no | no | no |
| common | no | yes | yes | no | no | no | no |
| application | yes | yes | yes | yes | no | no | no |
| utils | yes | yes | yes | no | yes | no | no |
| data | yes | yes | no | no | no | yes | no |
| presentation | yes | yes | yes | yes | yes | yes* | yes |

\* Presentation may import `@/data/portfolio` to pass it into a selector. It must not read raw fields when a selector exists.

## Common or utils?

- `src/common`: no knowledge of this site or its domain (math, string, generic types). Could be copied into another project unchanged.
- `src/utils`: knows about project data, routes or flow figures.
- If a helper needs a domain type, it goes in `utils`. Otherwise it goes in `common`.

## Naming

- Files: `PascalCase.astro` for components and layouts, `camelCase.ts` for modules, `kebab-case` for CSS.
- Constants: `SCREAMING_SNAKE_CASE`, grouped by concern in one file per concern (`theme.ts`, `timing.ts`).
- Selectors: `selectX(data)`. Route helpers: `xPath(id)`.
- DOM ids and classes: read from `DOM_ID` / `DOM_CLASS`. Do not type them again.

## How to add

- **A constant:** add it to the file for its concern in `src/constants`, export it with a unit suffix when it has one (`_MS`, `_PX`). Import it with `@/constants/...`.
- **A page:** add `src/pages/<route>.astro`, wrap it in `BaseLayout`, take titles and paths from `src/constants/site.ts`, and take content through a selector.
- **A section:** add `src/components/<Name>.astro`, its id in `SECTION_ID`, and render it from `index.astro`.

## Review checklist

- [ ] `npm run verify` exits 0 (astro check, lint, check:rules, build).
- [ ] No `'../'` import. New files use `@/`.
- [ ] No number, URL, route, storage key or selector typed inline (R1).
- [ ] No helper copied from another file (R3).
- [ ] New imports respect the dependency table (R4).
- [ ] The diff touches only the files the task names (R5).
- [ ] Known exceptions are listed above and nothing else.

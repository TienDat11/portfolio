# Portfolio

Personal portfolio website built with React + TypeScript + Tailwind CSS.

## Live Demo
[https://tiendat11.github.io/portfolio](https://tiendat11.github.io/portfolio)

## Tech Stack
- React 18 + TypeScript
- Vite
- Tailwind CSS
- GitHub Pages (deploy)

## Development
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Redesign notes (branch redesign/civitas-style)

Visual system: CSS tokens in src/index.css (vanilla/paper background, ink, indigo, night panel), Space Grotesk and JetBrains Mono self-hosted via @fontsource (no runtime Google Fonts calls).

Components added or changed:
- src/components/Hero.tsx: title block, highlight chips, CV menu, dark panel with the UniGuide flow (lazy loaded).
- src/components/flow/FlowFigure.tsx: animated architecture figure (SVG + requestAnimationFrame). Pauses off-screen and in hidden tabs. Reduced motion shows the static diagram. Hover, focus or tap a stage for detail; a screen-reader list carries the same text.
- src/lib/flowLayout.ts: grid-to-pixel layout (horizontal on wide screens, vertical below 700px), edge curves, Bezier sampling.
- src/data/flows.ts: flow specs for UniGuide AI v2, Crosstechedu, Tennis Match Analytics and FaceFind.
- Navbar, About, Skills, Projects (track filter), ProjectCard, MoreProjects, Experience, Education, Contact, CvMenu, Footer, App.tsx restyled. Data stays in src/data/portfolio.ts.
- Removed: HeroScrollStage, ScrollSection, src/lib/deviceRenderer.ts, src/lib/frames.ts. public/sequence/ and scripts/render-3d/ were deleted.

How to add a flow figure:
1. Make sure the project exists in src/data/portfolio.ts (projects[].id).
2. Append a FlowSpec to src/data/flows.ts: projectId, title, stages (id, label, sub, detail, col, row on a grid of up to 4 columns and 3 rows), paths (ordered stage ids, one animated packet per path), sources.
3. Add only stages that portfolio.ts, the CV or the project README supports. Mark anything undocumented as omitted.
4. The figure appears in the project card automatically. The project set as HERO_FLOW_ID in flows.ts is shown in the hero instead.

How to preview:
- npm ci && npm run dev, then open http://localhost:5173/portfolio/
- npm run build && npm run preview, then open http://localhost:4173/portfolio/
- Screenshots from the QA run go to _shots/ (git-ignored).

# Round Zero

**Round Zero** is a browser-based technical quiz trainer for software developers. It helps prepare for technical interviews and sharpen core mechanics across programming languages, databases, frameworks, and infrastructure.

The app runs entirely on the client: all question packs live in static JSON files, while progress, unfinished games, and statistics are stored in `localStorage`.

## What's Inside

### Stacks & Topics

Questions are organized by stack, topic, and difficulty level (`Junior`, `Middle`, `Senior`). You can start a round for a specific level, an entire topic, or a whole stack at once.

- **JavaScript** — Scope, Context (`this`), Prototypes, Modules, Promises, Event Loop
- **TypeScript** — Base
- **Go** — Slices, Goroutines, Channels, Contexts, Pointers, Maps, Interfaces, `defer`, Generics, Errors, Structs, `sync`, Strings
- **PostgreSQL** — SQL, Indexes, Transactions, Window functions
- **Node.js** — Base
- **NestJS** — Base
- **React** — Base
- **CSS** — Cascade, Layout (`Middle`, `Senior`)
- **Infra** — Redis, Kafka (`Junior`, `Middle`)

### Question Types

- **Code** — predict the output of a code snippet
- **Text** — choose the right answer out of four options
- **True / false** — evaluate a statement
- **I know / I don't** — self-check with a revealable reference answer

### Features

- **Flexible round setup**: configure round size, filter by question type, and pick the question pool (*All*, *New*, *Mistakes*).
- **Timer & layout**: configurable seconds per question, optional pause toggle, and single- or two-column round layout on wide screens.
- **Saved progress**: resume unfinished games anytime from the home page.
- **Rating & ranks**: earn points based on pack difficulty (`junior +1`, `middle +2`, `senior +3`) multiplied by your daily streak; climb 8 ranks from *Rookie* to *Legend* and track rating growth over a week, month, or year.
- **Activity heatmap**: a year-long calendar of your answers with per-day and per-pack breakdowns.
- **Flagging crooked questions**: flag questionable or ambiguous items during a round, then review and copy their IDs in Settings.
- **Localization & themes**: Russian and English UI (with translated question packs), plus light and dark themes.

## Tech Stack

- React 19, TypeScript, Vite
- MUI (`@mui/material`), React Router, `i18next` / `react-i18next`, `react-syntax-highlighter`
- Oxlint for linting
- Feature-Sliced Design architecture (`src/app`, `src/pages`, `src/widgets`, `src/features`, `src/entities`, `src/shared`)

## Getting Started

Requires Node.js 22+.

```bash
npm install
npm run dev
```

The dev server starts at `http://localhost:5180`.

### Scripts

- `npm run dev` — start the development server
- `npm run build` — run TypeScript type checking (`tsc -b`) and build for production
- `npm run preview` — preview the production build locally
- `npm run lint` — run Oxlint and validate question packs
- `npm run check:packs` — verify unique question IDs and `ru`/`en` pack parity

## Question Packs

Packs are stored under `public/packs/<stack>/<topic>/level-<level>-<locale>.json`, with matching question IDs across `ru` and `en`.

Use `scripts/lib/push-question.mjs` to add new questions — it increments `public/packs/last-id.json` and appends the question to both locales with the same ID. Run `npm run check:packs` afterward to verify integrity.

## Deployment

Build and deployment to GitHub Pages are automated via GitHub Actions (`.github/workflows/pages.yml`) on push to `master`.

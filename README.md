# Kōri · Kanji Flash

A local-first, zen-inspired kanji learning app. 2 211 JLPT kanji
(N5 – N1), stroke order, spaced repetition with FSRS, compound words
from JMdict, real Japanese example sentences from Tatoeba. Works
entirely offline after the first page load.

## Design goals

- **Local-first**: all user data lives in IndexedDB (Dexie). Nothing
  leaves the device. The app works offline after the first visit.
- **Static data, versioned in-repo**: kanji, strokes, compounds and
  sentences are committed JSON files, generated once by the scripts
  in `scripts/`.
- **No backend**: a single Vite SPA. Dynamic imports keep the initial
  bundle lean.
- **Open data end-to-end**: every dataset is sourced from open
  Creative Commons corpora (see [`THIRD_PARTY.md`](THIRD_PARTY.md)).

## Stack

| Layer | Choice |
|---|---|
| Front | React 19 + TypeScript, Vite 8 |
| Routing | TanStack Router (code-based) |
| Storage | Dexie (IndexedDB) |
| State | Zustand (user profile) |
| Styling | Tailwind v4 + minimal hand-crafted CSS tokens |
| SRS algorithm | `ts-fsrs` |

## Running the app

```bash
pnpm install
pnpm dev          # http://localhost:5173
```

```bash
pnpm build        # type-check + production build
pnpm preview      # serve the production build
pnpm lint         # ESLint
```

## Data pipeline

Each script is a one-shot that reads the existing datasets, fetches
authoritative sources, and writes a JSON file back into `src/data/`.
Rerun only when you want to refresh the data.

```bash
pnpm kanji:fetch             # kanji.json       — metadata (kanjiapi.dev)
pnpm kanji:fetch-strokes     # strokes.json     — stroke paths (KanjiVG)
pnpm kanji:fetch-compounds   # compounds.json   — 4 compounds/kanji (JMdict)
pnpm kanji:fetch-sentences   # sentences.json   — 2 sentences/kanji (Tatoeba)
```

All datasets are CC BY / CC BY-SA licensed (see
[`THIRD_PARTY.md`](THIRD_PARTY.md) for attribution and licence
details). Any dataset redistributed from this repo must preserve
those credits.

## Architecture

```
src/
├── main.tsx                bootstrap + DB recovery
├── index.css               design tokens + typography + hover classes
├── data/                   static JSON datasets + seed loader
├── db/                     Dexie schema + reseed logic
├── lib/                    shared utilities (format, types)
├── components/             generic primitives (Enso, Nav, CtaCard, …)
├── features/
│   ├── profile/            user profile store (Zustand)
│   ├── stats/              derived queries (streak, retention, …)
│   ├── srs/                FSRS wrapper
│   ├── discover/           new-kanji queue
│   └── review/             review queue + Flashcard + RatingButton
└── routes/                 Home, Discover, Review, Browse
```

The original Claude-designed HTML prototype lives under
[`docs/prototype/`](docs/prototype/) for reference when porting
styles.

## Current coverage

- **2 211 / 2 211** kanji with metadata + stroke order (100 %)
- **1 975 / 2 211** kanji with compound words (~89 %)
- **2 025 / 2 211** kanji with example sentences (~92 %)

Missing coverage is concentrated in rare N1 kanji that don't appear
in JMdict's "common" subset or Tatoeba.

## Licence

The app code is yours to license as you see fit. The bundled data
files (`kanji.json`, `strokes.json`, `compounds.json`,
`sentences.json`) carry their own Creative Commons licences —
detailed in [`THIRD_PARTY.md`](THIRD_PARTY.md).

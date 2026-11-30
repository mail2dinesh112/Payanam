# Payanam Frontend

React + Vite + Tailwind CSS frontend for the Payanam family & friends trip manager.

## Module 1 — Trip Management

Implemented in `src/features/trips` and `src/features/destinations`:

- Trip listing with search, type/status filters, and archived history
- Create / edit / view trip dashboards
- Archive, restore, and confirmed permanent deletion
- Destination add / edit / remove / reorder

## Getting started

```bash
npm install
npm run dev
```

Dev server: <http://localhost:5173>

The development API base URL comes from `.env.development`
(`VITE_API_BASE_URL=http://localhost:8000/api`). Start the FastAPI backend from
the `backend/` directory before using the app.

## Build

```bash
npm run build
npm run preview
```

## Structure

```
src/
├── app/            App shell, router, global providers
├── components/     Reusable common + layout components
├── features/       One folder per module (trips, destinations, …)
├── hooks/          Shared hooks (useDebounce)
├── services/       fetch-based API client and endpoint map
├── styles/         Tailwind entry + brand palette tokens
└── utils/          Formatters and constants
```

## Design tokens

The brand palette from the PRD lives in `src/styles/index.css` as CSS variables
and Tailwind `@theme` tokens, including the reusable `.btn-primary`, `.hero`,
`.card`, and `.surface` classes.

## Environment

| File | Purpose |
|---|---|
| `.env.development` | Local backend (`http://localhost:8000/api`) |
| `.env.production` | Production API base URL (update at deploy time) |

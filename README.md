# SurveySail

A three-step interactive survey configuration wizard built with React, TypeScript, Vite, and Express. Configure survey metadata, craft dynamic questions across five input types (single choice, multiple choice, dropdown, text, and file attachment) or start from pre-configured templates, preview responses live, and export printable PDF sheets.

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later) — or [Bun](https://bun.sh/) if using the included `bun.lock`

## Getting Started

1. **Clone the repository**

   ```bash
   git clone <your-repo-url>
   cd <your-repo-folder>
   ```

2. **Install dependencies**

   Using `npm`:

   ```bash
   npm install
   ```

   Or using `bun`:

   ```bash
   bun install
   ```

3. **Run the development server**

   ```bash
   npm run dev
   ```

   *(Or `bun run dev`)*

   This starts the Express backend and Vite dev server together. Open [http://localhost:3000](http://localhost:3000) in your browser.

   No API keys or external database setup are required to run locally—template loading and survey submissions are handled by the built-in Express server (`server.ts`), and drafts are saved in browser `localStorage`.

## Production Build

Build the frontend bundle and run the production server:

```bash
npm run build
NODE_ENV=production npm start
```

You can override the default port (`3000`) with the `PORT` environment variable:

```bash
PORT=8080 NODE_ENV=production npm start
```

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Express + Vite development server on port `3000` |
| `npm run build` | Build the production client assets into `dist/` |
| `npm start` | Start the Express server (`server.ts`) |
| `npm run lint` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run clean` | Remove build artifacts (`dist/`) |

## Project Structure

- `server.ts` — Express server providing `/api/survey-templates` and `/api/surveys`, plus Vite middleware in dev and static serving in production
- `src/App.tsx` — Main wizard shell, step transitions, and draft recovery
- `src/components/` — Wizard steps (`Step1Metadata`, `Step2Questions`, `Step3Review`), interactive cards, print sheet, and modals
- `src/styles/surveysail.css` — Centralized stylesheet containing theme tokens, layout, animations, and print rules
- `src/schemas/surveySchema.ts` — Zod validation schemas for survey metadata and questions
- `src/utils/` — File preview helpers, keyboard navigation, and PDF export

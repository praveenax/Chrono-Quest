# Chrono Quest

A browser-based chronological card game and my entry to Gamedev.js Jam 2023. Built with React 18, Vite, Framer Motion, and Lodash.

## How to run locally

Requirements: Node.js 22.13+ (or 24+) and npm.

```powershell
npm install
npm run dev
```

Open <http://localhost:5173>. `npm start` is also available as an alias for `npm run dev`.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server with hot module reload. |
| `npm run build` | Create an optimized production bundle in `dist/`. |
| `npm run preview` | Serve the production build locally. |
| `npm test` | Run the Vitest suite once. |
| `npm run test:watch` | Run Vitest in watch mode. |
| `node readExcel.js` | Print JSON generated from all sheets of `Book.xlsx`. |

Vite is configured with `base: './'` in `vite.config.mjs`, so the production build can be served from a subdirectory.

## Data entry for more historical events

The game reads event data from `src/cards.json`. `readExcel.js` converts `Book.xlsx` into the JSON shape used by the game.

1. Populate `Book.xlsx` with more or different events.
2. Run `node readExcel.js` to print the JSON in the terminal.
3. Copy the generated array into `src/cards.json`.
4. The Vite dev server reloads the updated data automatically; run `npm run build` again for a production bundle.


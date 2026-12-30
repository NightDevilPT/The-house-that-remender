# The House That Remembers
First-person horror story in eight chapters. All eight chapters are built. Next.js (static), React, three.js.

- `npm install`, `npm run dev` to try it, `npm run build` for Vercel (folder `out/`), `npm run build:crazygames` for CrazyGames (folder `dist-crazygames/`).
- `.env`: start values for colours, sound, voices, scares. `npm run check` looks for mistakes and for voices without a text before every build.
- `game/chapters/`: one file for each chapter with its tasks, clues, texts and scares. A new chapter is a new file there and one line in `game/chapters/index.js`.
- `docs/FOLDER-STRUCTURE.md`: what every folder and file is for.
- `game/villa.js`, `rooms.js`, `garden.js`, `decay.js`: the house. `look.js`: surfaces and light. `beings.js`: the figure and the child. `engine.js`: walking, fear, torch, saving. `components/`: menu, settings, screens.
- `tests/play.cjs` plays chapter 1 by itself. Serve `out/` on port 8113, then `node tests/play.cjs <folder for pictures> 1280 720`. Other plans: `PLAN=./plan-seven.cjs`, `plan-rest.cjs` (needs a build without test mode), `plan-scares.cjs`, `plan-turn.cjs`.

Before you change anything, read [docs/README.md](docs/README.md).

# Folder structure: The House That Remembers

A first-person horror game in eight chapters. It is a static website made with Next.js and React. The 3D world is drawn with three.js. There is no server and no database: progress is saved in the browser, or with the CrazyGames account.

## Overview

```
the-house-that-remembers/
├── app/                      The web page: start page, fonts, all styles
│   ├── layout.jsx            Fonts and the frame of every page
│   ├── page.jsx              Shows the game
│   └── globals.css           Look of menu, texts, buttons and papers
├── components/               Everything drawn over the 3D picture (React)
│   ├── Game.jsx              Menu, chapter list, goal line, buttons, notebook, end screen
│   ├── Paper.jsx             Letters, notes and photos that open large
│   ├── Pictures.jsx          Drawn pictures: clock, suitcase, train, family photos
│   ├── Settings.jsx          Settings: colours, sound, voices, scares
│   ├── Terms.jsx             Terms, privacy, credits and "I understand". Licence texts: public/licences.html
│   ├── Agree.jsx             The window of the first visit, with the tick (not in the CrazyGames build)
│   └── Full.jsx              Full screen button (not in the CrazyGames build)
├── game/                     The game itself, no React
│   ├── chapters/             One file for each chapter, and the list of them
│   │   ├── index.js          List of all chapters
│   │   ├── one.js            1. The Villa
│   │   ├── two.js            2. The Stopped Clock
│   │   ├── three.js          3. The Family's Secret
│   │   ├── four.js           4. The Night of the Fire
│   │   ├── five.js           5. The Locked Room
│   │   ├── six.js            6. Behind the Walls
│   │   ├── seven.js          7. The Grave in the Garden
│   │   └── eight.js          8. The Last Night
│   ├── words.js              Puts names and numbers into the texts
│   ├── engine.js             Rules: walking, using things, fear, torch, saving
│   ├── stalker.js            The ghost: finds her way, waits, hunts, chases
│   ├── mind.js               Her power in each chapter, and what she learns about the player
│   ├── tools.js              Cross, holy water, blessed candle and her name: where they lie and what they do
│   ├── holy.js               Draws them: in the hand, the circle of light, the thrown water
│   ├── horror.js             Her look in each chapter: size, mouth, burning edges, light in the eyes
│   ├── queen.js              The ghost, a burnt nun: more burnt in each chapter, one more burning scrap round her head for everything she learns
│   ├── powers.js             Her powers: invisible steps, burning footprints, wall, ceiling, sudden face, breaking bottle
│   ├── peek.js               She looks round the edge of an open door
│   ├── gold.js               Golden dust and the light from the sky at the end
│   ├── view.js               Draws every picture: light, fog, camera
│   ├── villa.js              The house: hall, stairs, hallway, living room, burnt bedroom
│   ├── rooms.js              Dining room and kitchen
│   ├── upstairs.js           Study and parents' bedroom
│   ├── childroom.js          The boy's bedroom
│   ├── burnt.js              The burnt sewing room and the weak floor
│   ├── walls.js              The passages behind the walls (chapter 6)
│   ├── lastnight.js          Cupboards and holes of chapter 8
│   ├── grave.js              Shed, well, graves and the village people of chapter 7
│   ├── who.js                The page "Who is she?" in the notebook
│   ├── garden.js             Road, gate, garden and the front of the villa
│   ├── decay.js, marks.js    Torn paper, roots, soot, scratches
│   ├── drawings.js           The boy's drawings
│   ├── cloths.js             Cloths over the furniture (made by tools/cloths.mjs)
│   ├── fire.js               Flames
│   ├── beings.js             Moves the ghost: walking, crawling, climbing, fingers, cloth
│   ├── people.js             The boy, his two friends, Mum, Dad and Sister Marta: poses and faces
│   ├── hands.js              The player's own hands and the torch
│   ├── look.js, kit.js       Surfaces, and the building kit for all models
│   ├── sound.js              All sounds, made in code and in 3D: roar, breath, steps, doors, echo
│   ├── voice.js              Plays the spoken voices, one at a time
│   ├── voicelist.js          Which text has which recording (written by scripts/voices.mjs)
│   ├── config.js             Every number a designer would change
│   ├── setup.js              Reads .env
│   ├── colors.js             Colours a player can choose
│   ├── settings.js           What a player can change
│   ├── known.js              Which hints the player has seen already
│   ├── progress.js, store.js Stars, best times, saving
│   ├── portal.js             The only file that talks to CrazyGames
│   └── version.js            Written by scripts/files.mjs
├── public/game/              Models, surfaces and voices (voice/, queen, q-... = the ghost, p-... = the living people, hands, walls)
├── scripts/                  Checks and builds
│   ├── check.mjs             Finds mistakes, and voices without a text
│   ├── voices.mjs            Packs the recordings, one file for each chapter
│   ├── env.mjs               Reads .env when there is one, and sets the CrazyGames build
│   ├── build.mjs             Runs the Next.js build for CrazyGames
│   ├── files.mjs             Packs the models into files.js
│   └── crazygames.mjs        Makes the folder for CrazyGames
├── tests/                    A robot that plays the game
│   ├── play.cjs              Starts the browser and plays
│   └── plan-*.cjs            One plan for each chapter and each special case
├── tools/                    How the models and surfaces were made (only tools/voice/, the recordings, is needed to build)
├── docs/                     Story, knowledge graph, developer details, rules, and this file. Start with docs/README.md
├── .env.example              Start values: colours, sound, voices, scares. Copy it to .env to change them. .env is not on GitHub
├── next.config.mjs           Next.js setup: static website
├── package.json              Packages and commands
└── README.md                 Start page of the project: controls, setup, credits
```

These folders are made by commands and can be deleted at any time:

| Folder | Made by | For |
|---|---|---|
| `node_modules/` | `npm install` | packages |
| `.next/` | `npm run dev`, `npm run build` | working files of Next.js |
| `out/` | `npm run build` | Vercel or your own website |
| `dist-crazygames/` | `npm run build:crazygames` | upload to CrazyGames |

## How the parts work together

1. `app/page.jsx` shows `components/Game.jsx`.
2. `Game.jsx` starts `game/engine.js` (the rules) and `game/view.js` (the picture).
3. The engine runs one chapter from `game/chapters/`. The chapter says what the goals, clues, texts, scenes and scares are.
4. `game/stalker.js` moves the ghost. `game/view.js` draws the house, the light and everybody in it.
5. `components/` shows the texts, buttons and papers over the picture.

## Where to change something

| I want to change | File |
|---|---|
| Story, goals, clues, texts of a chapter | `game/chapters/<number>.js` |
| A voice | The sound file in `tools/voice/`, and its text and length in `tools/voice/lines.json`. The text in the chapter must be the same |
| Speed of the ghost, running time, how long the photo burns | `game/config.js` |
| Start colours, sound, voices | `.env`, a copy of `.env.example` |
| A room or a piece of furniture | `game/villa.js`, `rooms.js`, `upstairs.js`, `childroom.js` |
| Look of menu and buttons | `app/globals.css` |
| A sound | `game/sound.js` |

## Add a new chapter

1. Make a new file in `game/chapters/`, for example `nine.js`. Copy the shape of `eight.js`.
2. Add one line in `game/chapters/index.js`.
3. Add the recordings to `tools/voice/`.
4. Run `npm run check`. It names every mistake.
5. Write a plan in `tests/` that plays the chapter.

## Commands

| Command | What it does |
|---|---|
| `npm install` | Gets the packages, once |
| `npm run dev` | Starts the game on your computer |
| `npm run check` | Looks for mistakes |
| `npm run build` | Makes the website in `out/` |
| `npm run build:crazygames` | Makes the CrazyGames version in `dist-crazygames/` |

## Rules of the project

- The game is in English only. Every recording needs the same text in its chapter, or the build stops.
- A voice is never alone: its text is always on the screen.
- The storyteller and the player have no voice, only text.
- Only `game/portal.js` may talk to CrazyGames.
- No secrets in `.env`: every value there can be read in the browser.
- All paths in the CrazyGames version are relative, and that version has no full screen button of its own.

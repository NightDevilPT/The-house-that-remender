# The House That Remembers

![A boy stands in front of an old burnt villa while a huge dark figure with glowing eyes rises behind the roof](docs/images/cover.jpg)

A first-person horror game in eight chapters that runs in the web browser, on computer and phone. You are a boy who walks into an old burnt villa. The door slams shut, the light goes out, and somebody is upstairs.

> **For players aged 13 or more.** The game has darkness, sudden scares, loud sounds and flickering light, which can cause seizures in some people. Sudden scares, screen shake and sound can be switched off in Settings.

## Contents

- [About the game](#about-the-game)
- [Controls](#controls)
- [Run it on your computer](#run-it-on-your-computer)
- [Put it online](#put-it-online)
- [Settings in .env](#settings-in-env)
- [Project structure](#project-structure)
- [Tests](#tests)
- [Documentation](#documentation)
- [Credits](#credits)
- [Rights](#rights)
- [Contact](#contact)

## About the game

- Eight chapters, played one after the other: The Villa, The Stopped Clock, The Family's Secret, The Night of the Fire, The Locked Room, Behind the Walls, The Grave in the Garden, The Last Night.
- Clues, letters and photos tell the story. A notebook keeps them, so everything can be read again.
- Fear grows in the dark. When the bar is full, you faint.
- From chapter 2 a ghost is in the house. Look at her, hide, run, or use the cross, holy water and a blessed candle.
- Spoken voices, always with the text on the screen.
- Progress is saved in the browser. There is no server, no database and no tracking.

## Controls

| Action | Computer | Phone |
|---|---|---|
| Walk | W A S D or arrow keys | Left thumb |
| Look around | Mouse | Right thumb |
| Take, open, push | E | Hand button |
| Run | Shift | Shoe button |
| Look behind you | Hold Q | Hold the arrow button |
| Bend down under smoke | C | Double arrow button |
| Torch | F | Torch button |
| Break free | E or Space, fast | Tap fast |
| Play the music box | M | Note button |
| Hold up the cross | 1 | Cross button |
| Throw holy water | 2 | Drop button |
| Put down the candle | 3 | Flame button |
| Call her name | 4 | Head button |
| Notebook | N | Notebook button |
| How to play | I | In the menu |
| Pause | P | Pause button |

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.15 or newer.

```bash
git clone https://github.com/NightDevilPT/The-house-that-remender.git
cd The-house-that-remender
npm install
npm run dev
```

Then open http://localhost:3000.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the game on your computer |
| `npm run check` | Looks for mistakes, and for voices without a text |
| `npm run build` | Runs the check and makes the website in `out/` |
| `npm run build:crazygames` | Makes the CrazyGames version in `dist-crazygames/` |

A build also rewrites `game/version.js` and the packed files in `public/game/`, so Git shows them as changed.

**Made with:** Next.js 16 (static website), React 19, three.js for the 3D world, and Web Audio for sounds made in code.

## Put it online

**Vercel:** import this repository and keep the default settings. Vercel finds Next.js by itself and runs `npm run build`. No environment variables are needed, because the game has its own start values. Vercel's free Hobby plan is for non-commercial use only.

**Another website:** run `npm run build` and upload everything in `out/`.

**CrazyGames:** run `npm run build:crazygames`, then zip and upload what is in `dist-crazygames/`.

## Settings in .env

The game works without a `.env` file. To change its start values, copy `.env.example` to `.env`, change a line there and build again. `.env` stays on your computer and is not on GitHub. On Vercel, add the same names under Environment Variables. What a player chooses in Settings wins over these values. The most useful ones:

| Name | Values |
|---|---|
| `NEXT_PUBLIC_BRIGHTNESS` | 0.5 dark to 2 bright |
| `NEXT_PUBLIC_SOUND`, `NEXT_PUBLIC_VOICES` | 1 on, 0 off |
| `NEXT_PUBLIC_VOLUME` | 0 to 1 |
| `NEXT_PUBLIC_SCARES` | 2 normal, 1 fewer, 0 off |
| `NEXT_PUBLIC_EASY` | 1 on: fear grows slower |
| `NEXT_PUBLIC_TEST_MODE` | 1 opens every chapter for testing. Keep 0 for players |

Every value in `.env` reaches the player's browser. Never write a password or a secret key there.

## Project structure

```
app/          The web page, fonts and styles
components/   Menu, notebook, letters and settings (React)
game/         The game itself: rules, house, ghost, sound
  chapters/   One file for each chapter
public/game/  Models, surfaces and packed voices
scripts/      Checks and builds
tests/        A robot that plays the game
tools/        How the models were made, and the voice recordings
docs/         Story, rules and developer notes
```

Every file is explained in [docs/FOLDER-STRUCTURE.md](docs/FOLDER-STRUCTURE.md), which also shows how to add a chapter.

## Tests

The tests play the game in Chromium with [Playwright](https://playwright.dev), which is not part of `npm install`.

```bash
npm install --no-save playwright
npx playwright install chromium
npm run build
npx serve out -l 8113
```

In a second terminal:

```bash
mkdir pictures
node tests/play.cjs pictures 1280 720
```

This plays chapter 1 and saves pictures. For another plan, set `PLAN`, for example `PLAN=./plan-seven.cjs`.

## Documentation

Read [docs/README.md](docs/README.md) before you change the game. **Spoiler warning:** the files in `docs/` tell the whole story, including the ending.

## Credits

- **Story:** Vanshika Nahar and Pawan Tadagi
- **Developer:** Pawan Tadagi, made with Claude Code and other AI tools
- **Voices:** Kokoro (Apache License 2.0)
- **First shapes of bodies and hands:** MakeHuman (CC0)
- **Photos of walls and floors:** Poly Haven (CC0)
- **Fonts:** Alegreya Sans, IM Fell English, Kalam (SIL Open Font License)
- **Open code:** three.js, Next.js, React (MIT License), Lucide icons (ISC License)

The full licence texts are in [public/licences.html](public/licences.html).

## Rights

Free to play, all rights reserved. The source code, models, pictures, voices and story belong to the makers. You may not copy, change, sell or publish them without written permission. The open parts named in the credits keep their own licences.

## Contact

Pawan Tadagi: [nightdevilpt@gmail.com](mailto:nightdevilpt@gmail.com) · [github.com/NightDevilPT](https://github.com/NightDevilPT)

# Rules

## Decisions that stay

Only Pawan Tadagi can change these.

- The story in [STORY.md](STORY.md) and the 8 chapter names stay as they are.
- English only. The storyteller and the player have no voice, only text.
- Every spoken line has its text on the screen: 1 to 2 lines, no background, never over the middle.
- The ghost is a burnt nun with exactly 2 hands. She becomes more frightening from chapter to chapter.
- She is never shown burning at the tree, and never heard in pain. No blood and no injuries.
- Nothing is copied from another game or film.
- Difficult is good, confusing is bad. The goal line and the arrow stay. A teaching hint comes only the first time.
- Every clue can be read again.
- The CrazyGames zip stays under 7 to 8 MB. CrazyGames rules win over our own wishes.
- Free tools only.

## Document rules

| Document | Where | When it must change |
|---|---|---|
| Terms, with "I understand" | `components/Terms.jsx` | New rules, a price, a new platform. Raise `VERSION`, then every player is asked again |
| Privacy | `components/Terms.jsx` | Ads, login, statistics, or anything new that is saved or sent |
| Credits | `components/Terms.jsx` | A new person, tool, font, voice, model or picture |
| Licence texts | `public/licences.html` | The same as credits |
| Warnings: age, sudden scares, flickering light | Start screen and terms | A stronger scare or light |
| Contact | `components/Terms.jsx` | New email or link |

- The game is free to play. The source code, models, pictures, voices and story are private.
- Never add a file from somebody else without its licence. Commercial use must be allowed.
- Ask a person before their full name goes into the game.
- The project folder never goes into a public GitHub repository, because the code is private. Use a private one, also for Vercel.
- Vercel's free Hobby plan is only for private use without earning money. Ads, sales or donations need the Pro plan.
- Before a release, search for the game name on itch.io, Steam and in the trademark register.
- No secrets, passwords or tax details in this project.

## Check list for every change

1. Read STORY.md, KNOWLEDGE-GRAPH.md and this file.
2. Copy the last good version.
3. Change one thing.
4. Run `npm run check`, then the tests of the chapters it touches. Before a release run all tests.
5. Look at pictures on a phone size and a computer size.
6. Update the docs in the same change: story, knowledge graph, rules, credits.
7. Say what was not tested, for example a real phone.

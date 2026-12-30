# Knowledge graph

How everything in the game is connected. GitHub and VS Code (with a Mermaid extension) show the drawings. The tables say the same in words.

## People and events

```mermaid
graph TD
  V[Villagers] -->|burned by mistake| M[Sister Marta]
  M -->|her photo lies in| B[Box under the dead tree]
  S[Holy seal] -->|closed| B
  C[The boy] -->|opened with friends| B
  B -->|set free| N[The angry nun]
  N -->|lives in| F[Family photos]
  N -->|copies the voice of| D[Dad]
  P[Dad and Mum] -->|burned| F
  F -->|the fire killed| C
  P -->|missed one| L[The last photo]
  L -->|keeps her here| N
  Y[Player] -->|burns| L
  Y -->|says her name| M
  Y -->|leads home| C
```

## Which chapter needs which

```mermaid
graph LR
  1[1 Villa] -->|knocks upstairs| 2[2 Clock]
  2 -->|study key| 3[3 Secret]
  3 -->|burnt key| 4[4 Fire]
  4 -->|key to the boy's room| 5[5 Locked Room]
  5 -->|back of the wardrobe| 6[6 Walls]
  6 -->|last door| 7[7 Grave]
  7 -->|her name| 8[8 Last Night]
```

## Facts that several chapters use

Change one of these, and every place in the row must change too.

| Fact | Used in | Meaning |
|---|---|---|
| 11:10 | 5, 6, 7, 8 | The false voice calls the boy |
| 11:40 | 5, 6 | The real Dad comes home |
| 11:11 | ending | Time goes on again |
| Red ball | 6, 8, ending | The real boy. She never has it |
| Cross with S. M. | 2 to 8 | It was hers, and it still holds the good part of her |
| Toy car | 2, 4 | The boy is near and keeps his promise |
| Music box | 5, 6 | Makes her stand still. Not in chapter 8 |
| 3-8-5 | 5 | Wagon 3, 8 years old, 5 real lines on the wall |
| Dead tree | 1, 4, 7 | Her box and her grave |
| "Marta!" | 7, 8 | Her name. It stops her once, and brings peace at the end |

## Things and what they do

| Thing | Stops her how | Drawn in | Rules in |
|---|---|---|---|
| Looking at her | She often stands still. From chapter 3 on not always, in chapter 8 only slower | `queen.js` | `stalker.js`, `mind.js` |
| Cross | Holds her back while it is up | `holy.js` | `tools.js` |
| Holy water | Burns her until she fades away for a time | `holy.js` | `tools.js` |
| Blessed candle | A safe circle of light | `holy.js` | `tools.js` |
| Her name | Stands still for a moment | none | `tools.js` |
| Hiding places | She passes, but remembers where you hid | rooms | chapter files, `mind.js` |
| Break free | Ends a grab | `hands.js` | `engine.js` |

## From the story to the code

| Part | File in `game/` | Also touches |
|---|---|---|
| A chapter: goals, texts, clues, scenes | `chapters/<number>.js` | `voicelist.js`, `who.js`, `tests/plan-<number>.cjs` |
| The ghost's body | `queen.js`, `beings.js` | `horror.js` (look in each chapter) |
| Her behaviour | `stalker.js`, `mind.js`, `powers.js` | `config.js` (speeds) |
| The boy, parents, friends, Marta | `people.js` | `public/game/p-*.json` |
| Page "Who is she?" | `who.js` | every chapter |
| A spoken line | `tools/voice/lines.json` | the same text in the chapter |
| House and garden | `villa.js`, `rooms.js`, `upstairs.js`, `childroom.js`, `burnt.js`, `walls.js`, `garden.js`, `grave.js` | the ghost's paths |
| Terms, privacy, credits | `../components/Terms.jsx` | `public/licences.html` |

## Keep this file true

New person, thing, place, time or number in the story: add it here in the same change.

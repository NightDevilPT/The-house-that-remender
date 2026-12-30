// The terms and conditions, the privacy page, the credits, and the note on the start screen before the first game.
// CrazyGames allows one click before play, so "I understand" is the Start button itself and no extra window.
import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { T } from '../game/words';
import { keep, recall } from '../game/store';

const NAME = 'house-remembers-terms', VERSION = 2; // raise the version after a real change: every player is asked once more
export const accepted = () => (recall(NAME) || {}).version >= VERSION;
export const accept = () => keep(NAME, { version: VERSION });

const MAIL = 'nightdevilpt@gmail.com', GITHUB = 'github.com/NightDevilPT'; // public contact, wanted by the developer
const CONTACT = ['Contact', '', '', [[MAIL, 'mailto:' + MAIL], [GITHUB, 'https://' + GITHUB]]];
export const TEXT = [
  ['Using the game', 'By playing The House That Remembers you accept these terms. If you do not accept them, please do not play. The game is free to play. You may play it for your own fun, record it and show it in videos.'],
  ['Free to play, but private', 'Free to play does not mean free to take. The source code, the models, the pictures, the voices and the story are private and belong to the makers. You get only the right to play. You may not copy, change, sell or take apart the game or its files, or put it on another website or app, without written permission from the makers. The open parts named in the credits keep their own licences.'],
  ['Age and scary content', 'The game is made for players aged 13 or more. It is a horror game with darkness, a tall figure, sudden scares, loud sounds and flickering light. In Settings you can switch off the sudden scares, the screen shake and the sound.'],
  ['Your health', 'Flickering light can cause seizures in some people. If you or someone in your family has had epilepsy, ask a doctor before you play. Stop at once if you feel unwell, and take breaks.'],
  ['What the game saves', 'The game saves your settings, your finished chapters, your best times and that you accepted these terms. This stays in your browser, or with your CrazyGames account when you play there. The game itself does not ask for your name, email or location.'],
  ['An invented story', 'The story, the people, the village and the villa are invented. Any likeness to real people, places or events is by chance. The game does not want to hurt any religion or belief.'],
  ['The website you play on', 'The website that shows the game, such as CrazyGames, has its own terms and privacy policy. It may show ads and collect data under its own rules.'],
  ['No promise', 'The game is offered as it is. We try to keep it working, but we cannot promise that it is always free of mistakes or always online, or that saved games are never lost. Your rights under the law of your country stay as they are.'],
  ['Changes', 'These terms can change when the game changes. After an important change the game asks you again.'],
  CONTACT,
];
export const PRIVACY = [
  ['What the game saves', 'Your settings, your finished chapters, your best times and that you accepted the terms.'],
  ['Where it is saved', 'In your browser, or with your CrazyGames account when you play there. The makers of the game do not receive it.'],
  ['What the game does not ask for', 'Your name, email, phone number or location. The game itself has no ads and no tracking.'],
  ['The website you play on', 'The website that shows the game, such as CrazyGames, can show ads and collect data. A web host can also keep technical records, such as your internet address, to run the website safely. Their own privacy policies tell you more.'],
  ['How to delete it', 'Clear the website data in your browser. Your settings and finished chapters are then gone.'],
  CONTACT,
];
// Keep this list the same as public/licences.html
export const CREDITS = [
  ['Story', 'Vanshika Nahar and Pawan Tadagi'],
  ['Developer', 'Pawan Tadagi', 'Made with Claude Code'],
  CONTACT,
  ['The game', 'The villa, the ghost, the people and the sounds were made for this game, with help from AI tools. All rights reserved.'],
  ['Voices', 'Spoken by a computer: Kokoro (Apache License 2.0).'],
  ['Bodies and hands', 'The first shapes come from MakeHuman (CC0).'],
  ['Walls and floors', 'Photos from Poly Haven (CC0).'],
  ['Fonts', 'Alegreya Sans, IM Fell English and Kalam (SIL Open Font License).'],
  ['Open code', 'three.js, Next.js and React (MIT License), Lucide icons (ISC License).'],
  ['Licence texts', 'The full texts are in the file licences.html, next to the game.'],
];
const PAGES = { terms: ['Terms and conditions', TEXT], privacy: ['Privacy', PRIVACY], credits: ['Credits and licences', CREDITS] };
export default function Terms({ close, page = 'terms' }) {
  const [title, text] = PAGES[page];
  const [opened] = useState(() => performance.now()); // the tap that opened this must not close it
  return <div className="screen" id="terms" data-page={page}>
    <div className="top"><h1>{T(title)}</h1><button className="item" id="close" onClick={() => { if (performance.now() - opened > 350) close(); }}><ArrowLeft size={20} aria-hidden="true" />{T('Back')}</button></div>
    <p>{T('The House That Remembers, 30 December 2026')}</p>
    {text.map(([h, t, small, links]) => <section key={h}><h2>{T(h)}</h2>{t && <p>{T(t)}</p>}{small && <small>{T(small)}</small>}{links && links.map(([name, to]) => <p key={to}><a className="link" href={to} target="_blank" rel="noopener noreferrer">{name}</a></p>)}</section>)}
  </div>;
}

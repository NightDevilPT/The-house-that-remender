'use client';
// Everything that lies over the 3D picture: menu, text, bars, touch buttons, notebook, pause.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Speech, Droplet, Flame, ArrowDown, ArrowLeft, BookOpen, DoorClosed, ChevronDown, ChevronsDown, ChevronsUp, ChevronUp, LockOpen, BatteryFull, BatteryLow, BatteryMedium, BatteryWarning, Check, ChevronLeft, ChevronRight, Clock3, Ear, Eye, Flashlight, FlashlightOff, Footprints, Hand, HeartPulse, House, Info as InfoIcon, List, Lock, NotebookPen, Pause as PauseIcon, Play, RotateCcw, Search, Settings as Gear, SkipForward, Sparkles, Star, Undo2, Music } from 'lucide-react';
import { createGame } from '../game/engine';
import { CONFIG } from '../game/config';
import { CHAPTERS, built } from '../game/chapters';
import { PAGES } from '../game/chapters/three';
import { CHARGES, THINGS } from '../game/chapters/seven';
import { ROOMS } from '../game/villa';
import { EDGE, TEXT } from '../game/colors';
import { isOpen, progress } from '../game/progress';
import { missing, who, WHO } from '../game/who';
import { LEARNED, knowsWay } from '../game/mind';
import Terms, { accept, accepted } from './Terms';
import Agree, { mustAgree } from './Agree';
import Settings from './Settings';
import Full from './Full';
import Reading from './Paper';
import { Icon } from './Pictures';
import { T } from '../game/words';

const I = { size: 22, 'aria-hidden': true }, clock = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`, none = () => ({});
export default function Game() {
  const canvas = useRef(null), stage = useRef(null), [game, setGame] = useState(null), [error, setError] = useState('');
  useEffect(() => { let g; try { g = createGame(canvas.current, stage.current); } catch (e) { console.error(e); setError(String(e.message || e)); return; } window.game = g; setGame(g); return () => g.dispose(); }, []);
  return <div id="stage" ref={stage}><canvas id="game" ref={canvas} />{error && <div className="screen"><h1>{T('The game cannot start')}</h1><p>{T('This browser cannot show 3D pictures (WebGL 2). Please try a newer Chrome, Edge or Safari.')}</p></div>}{game && <Screens game={game} />}</div>;
}

function Screens({ game }) {
  const u = useSyncExternalStore(game.ui.subscribe, game.ui.get, none), playing = u.scene === 'play' || u.scene === 'cut';
  if (u.sideways) return <Turn game={game} />;
  return <div id="ui" className={u.size > 1 ? 'large' : ''} style={{ '--said': TEXT[u.text]?.show }}>
    {playing && <>{u.slit && <div id="slit" />}<div id="edge" style={{ '--tone': EDGE[u.edge]?.edge, opacity: u.held && !u.brace ? 1 : Math.max(0, (u.fear - 0.3) / 0.7) }} /><div id="black" style={{ opacity: u.black }} />{u.white > 0 && <div id="white" style={{ opacity: u.white }} />}{u.photo && <div id="frame" />}{u.line && <Line u={u} />}</>}
    {u.scene === 'play' && !u.faint && !u.held && <Hud u={u} game={game} />}{u.scene === 'play' && u.touch && !u.faint && !u.held && !u.hidden && <Touch u={u} game={game} />}{u.scene === 'play' && u.held && !u.faint && u.can && <Held u={u} />}
    {u.scene === 'cut' && <button id="skip" onClick={game.skip}><SkipForward {...I} />{T('Skip')}{!u.touch && <kbd>Enter</kbd>}</button>}
    {u.scene === 'title' && <Title u={u} game={game} />}{u.scene === 'pause' && <Paused game={game} />}{u.scene === 'notes' && <Notes u={u} game={game} />}{u.scene === 'info' && <Info u={u} close={game.resume} word={T('Go on')} />}
    {u.scene === 'paper' && u.paper && <Reading p={game.chapter.papers[u.paper]} n={numberOf(game, u.paper)} id={u.paper} touch={u.touch} close={game.resume} take={game.chapter.papers[u.paper].take ? game.take : null} />}{u.scene === 'safe' && <Safe u={u} game={game} />}{u.scene === 'case' && <Suitcase game={game} />}{u.scene === 'proof' && <Proof u={u} game={game} />}
    {u.scene === 'over' && <Over u={u} game={game} />}{u.scene === 'won' && <Won game={game} />}
  </div>;
}
const numberOf = (game, id) => game.chapter.numberOf ? game.chapter.numberOf(game.state, id) : 0;
// What somebody says or thinks. No box and no colour behind it, only a thin dark edge round the letters
const Line = ({ u }) => <p id="line" key={u.line} className={u.who} role="status">{T(u.line, { n: u.n })}</p>;
const Battery = ({ v }) => { const P = v > 0.66 ? BatteryFull : v > 0.33 ? BatteryMedium : v > 0.05 ? BatteryLow : BatteryWarning; return <P {...I} size={24} />; };

// The arrow to the next place. The engine moves it in every frame
function Mark({ game, label }) { const box = useRef(null); useEffect(() => { game.setMark(box.current); return () => game.setMark(null); }, [game]); return <div id="mark" ref={box} hidden><ArrowDown size={34} strokeWidth={2.6} aria-hidden="true" /><span>{label && T(label)}</span></div>; }
// clues found so far. All of them bring the third star
function Clues({ u, game }) { const n = u.clues ? u.clues.split(',').length : 0, m = Object.keys(game.chapter.clues).length; return <div id="count" key={n} className="bar" role="img" aria-label={T('Clues: {n} of {m}', { n, m })}><Star {...I} size={20} className={n === m ? 'on' : ''} /><span>{n}/{m}</span></div>; }
const roomName = id => (ROOMS.find(r => r.id === id) || { name: 'The garden' }).name;
const Missing = ({ c, l }) => <small id="missing">{T('You missed these clues')}: {l.map(k => T(c.clues[k][0]) + (c.extra[k] ? ` (${T(roomName(c.extra[k]))})` : '')).join(', ')}</small>;
function Hidden({ game }) { const box = useRef(null); useEffect(() => { game.setStar(box.current); return () => game.setStar(null); }, [game]); return <div id="star" ref={box} hidden><Star size={22} aria-hidden="true" /></div>; }
function Hud({ u, game }) {
  const hint = { move: u.touch ? 'Left thumb: walk' : 'W A S D: walk', look: u.touch ? 'Right thumb: look around' : 'Mouse: look around', torch: u.touch ? 'Tap the torch' : 'F: torch', duck: u.touch ? 'Tap the double arrow: bend down' : 'C: bend down' }[u.hint];
  return <div id="hud">
    {u.goal && <p id="goal" key={u.goal + u.found}>{T(u.goal, { n: u.found })}{u.tally && <small key={u.tally}>{T(u.tally, { n: u.found })}</small>}</p>}
    {u.pages && u.step === 'pages' && <Found u={u} />}
    <Mark game={game} label={u.guide} /><Hidden game={game} />
    {u.turn ? <p id="watch" className="now"><Undo2 {...I} size={28} />{T('Turn round now!')}</p> : u.watch >= 0 && <p id="watch"><Eye {...I} size={26} /><span>{u.watchTip && T('Keep looking at her')}<i><b style={{ transform: `scaleX(${u.watch})` }} /></i></span></p>}
    <div id="bars"><div className={u.fear > 0.7 ? 'bar high' : 'bar'} role="img" aria-label={T('Fear')}><HeartPulse {...I} size={24} /><i><b style={{ transform: `scaleX(${u.fear})` }} /></i></div><div className={u.battery < 0.15 ? 'bar high' : 'bar'} role="img" aria-label={T('Battery')}><Battery v={u.battery} /><i><b style={{ transform: `scaleX(${u.battery})` }} /></i></div>{u.chances >= 0 && <div id="chance" className={u.chances ? 'bar' : 'bar none'} role="img" aria-label={T(u.chances ? 'You can still break free' : 'You cannot break free again')}><Hand {...I} />{u.chances > 1 && <span>{u.chances}</span>}</div>}{u.box >= 0 && <div id="box" className={u.box > 1 ? 'bar high' : 'bar'} role="img" aria-label={T('Music box')}><Music {...I} size={24} /><i><b style={{ transform: `scaleX(${u.box > 1 ? u.box - 2 : u.box})` }} /></i>{!u.touch && <kbd>M</kbd>}</div>}<Clues u={u} game={game} /></div>
    {!u.hidden && <div id="dot" className={u.near ? 'on' : ''} />}
    {u.near && <p id="near">{!u.touch && <kbd>E</kbd>}{T(u.near)}{u.wind >= 0 && <i className="wind"><b style={{ transform: `scaleX(${u.wind})` }} /></i>}</p>}{hint && !u.near && <p id="hint">{T(hint)}</p>}
    {u.sign && <p id="sign" key={u.sign} className={u.side < 0 ? 'left' : u.side > 0 ? 'right' : ''}>{u.side < 0 && <ChevronLeft {...I} />}<Ear {...I} />{T(u.sign, u.signRoom ? { a: u.signRoom } : undefined)}{u.side > 0 && <ChevronRight {...I} />}</p>}
    {u.her && !u.sign && <p id="her"><BookOpen {...I} />{T('New in the notebook: Who is she?')}</p>}
    {!u.touch && !u.hidden && <Tools u={u} />}
    {!u.touch && <p id="keys"><kbd>N</kbd>{T('Notebook')}<kbd>P</kbd>{T('Pause')}</p>}
  </div>;
}
// The figure holds the player. Every tap on the screen counts, not only on the button
const Held = ({ u }) => <div id="held" className={u.touch ? 'touch' : ''}><i className="time"><b style={{ transform: `scaleX(${u.left})` }} /></i><button id="free" style={{ '--pull': u.pull }}><Hand size={40} aria-hidden="true" /><span>{T(u.word || (u.brace ? 'Hold the door' : 'Break free'))}</span></button><p>{T(u.touch ? 'Tap fast' : 'Press E or Space again and again')}</p></div>;
// the cross, holy water and candle that the player has. On a phone these are buttons, the engine listens to data-tool
const Latin = p => <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" {...p}><path d="M12 2.5v19M6 8.5h12" /></svg>;
function Tools({ u }) {
  const [cross, water, candle, name, ready = 1] = (u.tools || '-1,0,0,0').split(',').map(Number), l = [cross >= 0 && ['cross', Latin, cross, 0, 'Hold up the cross'], water > 0 && ['water', Droplet, ready, water, 'Throw holy water'], candle > 0 && ['candle', Flame, 1, candle, 'Put down the candle'], name > 0 && ['name', Speech, 1, name, 'Call her name']].map((q, i) => q && [...q, i + 1]).filter(Boolean); if (!l.length) return null;
  return <div id="tools" className={u.touch ? 'touch' : ''}>{l.map(([k, P, v, n, label, key]) => u.touch ? <button key={k} data-tool={k} aria-label={T(label)} className={v < 1 ? 'wait' : ''} style={{ '--k': v }}><P {...I} size={26} />{n > 1 && <b>{n}</b>}</button> : <span key={k} className={v < 1 ? 'wait' : ''} role="img" aria-label={T(label)} style={{ '--k': v }}><P {...I} size={26} />{n > 1 && <b>{n}</b>}<kbd>{key}</kbd></span>)}</div>;
}
function Touch({ u, game }) { // the engine listens to these buttons by their id
  const pad = useRef(null), home = useRef(null);
  useEffect(() => { game.setStick({ pad: pad.current, home: home.current }); return () => game.setStick(null); }, [game]);
  return <div id="touch"><div id="stickhome" ref={home}>{T('Move')}</div><div id="stick" ref={pad} hidden><i /></div>
    <button id="act" className={u.near ? 'ready' : ''} aria-label={T(u.near || 'Use')}><Hand size={36} aria-hidden="true" /></button>{u.duck ? <button id="run" className={u.duck === 2 ? 'on' : 'ask'} aria-label={T('Bend down')}>{u.duck === 2 ? <ChevronsUp {...I} /> : <ChevronsDown {...I} />}</button> : <button id="run" className={u.run ? 'on' : ''} aria-label={T('Run')}><Footprints {...I} /></button>}<button id="torch" className={(u.torch ? 'on' : '') + (u.hint === 'torch' ? ' ask' : '')} aria-label={T('Torch')}>{u.torch ? <Flashlight {...I} /> : <FlashlightOff {...I} />}</button><button id="back" aria-label={T('Look back')}><Undo2 {...I} /></button>{u.box >= 0 && <button id="music" className={u.box > 1 ? 'on' : ''} style={{ '--k': u.box > 1 ? u.box - 2 : u.box, opacity: u.box < 1 ? 0.5 : 1 }} aria-label={T('Music box')}><Music {...I} /></button>}
    <Tools u={u} />
    <button id="notes" onClick={() => game.pause('notes')} aria-label={T('Notebook')}><NotebookPen {...I} /></button><button id="pause" onClick={() => game.pause()} aria-label={T('Pause')}><PauseIcon {...I} /></button><Full small /></div>;
}

const Item = ({ id, icon: P, children, note, ...rest }) => <button id={id} className="item" {...rest}><P {...I} /><span>{children}{note && <small>{note}</small>}</span></button>;
function Top({ title, close, word, icon: P = ArrowLeft }) { const [opened] = useState(() => performance.now()); return <div className="top"><h1>{title}</h1><button className="item" id="close" onClick={() => { if (performance.now() - opened > 350) close(); }}><P {...I} />{word || T('Back')}</button></div>; } // the tap that opened the page must not close it
function Title({ u, game }) {
  const [open, setOpen] = useState(''), known = accepted(), n = (CHAPTERS.find(c => built(c.n) && isOpen(c.n) && !progress(c.n).done) || CHAPTERS[0]).n, p = progress(n), back = () => setOpen(''), [ask, setAsk] = useState(mustAgree);
  if (ask) return <Agree done={() => setAsk(false)} />;
  if (open === 'settings') return <Settings close={back} />; if (['terms', 'privacy', 'credits'].includes(open)) return <Terms key={open} page={open} close={back} />; if (open === 'info') return <Info u={u} close={back} />;
  if (open === 'chapters') return <div className="screen" id="chapters"><Top title={T('Chapters')} close={back} />{!known && <p className="note">{T('Before your first game: read the warning and tap "I understand, play" on the start screen.')}</p>}<ol>{CHAPTERS.map(c => { const q = progress(c.n), can = built(c.n) && isOpen(c.n); return <li key={c.n}><button disabled={!can || !known} onClick={() => game.begin(c.n)}><em>{c.n}</em><span>{T(c.name)}<small>{can ? q.done ? T('Best time {a}', { a: clock(q.best) }) : T('Not finished yet') : isOpen(c.n) ? T('This chapter is still being made') : T('Finish the chapter before')}</small></span>{can ? <Stars n={q.stars} size={20} /> : <Lock size={20} aria-hidden="true" />}</button></li>; })}</ol></div>;
  return <div className="screen" id="title"><h1>{T('The House That Remembers')}</h1>
    {u.failed ? <p>{T('The pictures did not load. Please open the game again.')} {u.failed}</p> : <>
      {!known && <p className="note">{T('A frightening game with sudden scares and flickering light, for players aged 13 or more. When you play, you accept the terms.')} <button className="link" onClick={() => setOpen('terms')}>{T('Read the terms')}</button></p>}
      <nav><Item id="start" icon={Play} disabled={!u.loaded} note={u.loaded ? T('Chapter {n}: {a}', { n, a: T(CHAPTERS[n - 1].name) }) : T('Opening the house')} onClick={() => { accept(); game.begin(n); }}>{T(known ? p.done ? 'Play again' : 'Start' : 'I understand, play')}</Item>
        <Item id="open_chapters" icon={List} onClick={() => setOpen('chapters')}>{T('Chapters')}</Item><Item id="open_settings" icon={Gear} onClick={() => setOpen('settings')}>{T('Settings')}</Item><Item id="open_info" icon={InfoIcon} onClick={() => setOpen('info')}>{T('How to play')}</Item><Full /></nav>
      <p className="note">{T('Best with headphones.')}{known && <> <button className="link" onClick={() => setOpen('terms')}>{T('Terms')}</button></>} <button className="link" onClick={() => setOpen('privacy')}>{T('Privacy')}</button> <button className="link" onClick={() => setOpen('credits')}>{T('Credits')}</button></p></>}
  </div>;
}
const Stars = ({ n, size = 44 }) => <span className="stars" role="img" aria-label={T('{n} of 3 stars', { n })}>{[1, 2, 3].map(k => <Star key={k} size={size} className={k <= n ? 'on' : ''} aria-hidden="true" />)}</span>;
const CONTROLS = [['Break free', 'E or Space, fast', 'Tap fast'], ['Walk', 'W A S D', 'Left thumb'], ['Look around', 'Mouse', 'Right thumb'], ['Take, open, push', 'E', 'Hand button'], ['Look behind you', 'Hold Q', 'Hold the arrow button'], ['Run', 'Shift', 'Shoe button'], ['Bend down under smoke', 'C', 'Double arrow button'], ['Torch', 'F', 'Torch button'], ['Play the music box', 'M', 'Note button'], ['Hold up the cross', '1', 'Cross button'], ['Throw holy water', '2', 'Drop button'], ['Put down the candle', '3', 'Flame button'], ['Call her name', '4', 'Head button'], ['Notebook', 'N', 'Notebook button'], ['Pause', 'P', 'Pause button']];
function Info({ u, close, word }) {
  const v = k => CONFIG[k].value;
  return <div className="screen" id="info"><Top title={T('How to play')} close={close} word={word} icon={word ? Play : ArrowLeft} />
    <ul className="tips"><li><ArrowDown {...I} /><span>{T('Follow the orange arrow. It leads to the next place, and the text at the top left says what to do there. You can switch it off in Settings.')}</span></li><li><Sparkles {...I} /><span>{T('What glows can be taken or read. A blue glow is a clue about her. You can read everything again, in the same place or in the notebook.')}</span></li><li><HeartPulse {...I} /><span>{T('Fear grows in the dark. When the bar is full, you faint. Without the torch that takes about {a} seconds.', { a: v('fear_dark') })}</span></li><li><BatteryMedium {...I} /><span>{T('A full battery gives {a} seconds of light. An empty torch still glows a little.', { a: v('battery_time') })}</span></li><li><Ear {...I} /><span>{T('Listen. Every important sound is also written on the screen, with an arrow to its side.')}</span></li><li><Eye {...I} /><span>{T('From chapter 2: she only moves while you do not look at her. Look at her for {a} seconds, and she goes away for a while.', { a: v('figure_stare') })}</span></li><li><Hand {...I} /><span>{T('A breath behind you is a warning. Turn round at once, and she cannot touch you.')}</span></li><li><Latin {...I} /><span>{T('The cross drives her away, holy water burns her to ash and keeps her away longest, and in the circle of a blessed candle she cannot touch you. Look at her to use the cross or the water.')}</span></li><li><Eye {...I} /><span>{T('From chapter 3 a look does not always stop her: she can run at you, drop from the ceiling or leap from a wall, and take hold of you. Run, use the cross or water, or tap fast to break free.')}</span></li><li><Droplet {...I} /><span>{T('One bottle of holy water is enough for {a} throws. When she is suddenly in front of you and you are running or afraid, the open bottle can fall and break.', { a: v('water_uses') })}</span></li><li><Footprints {...I} /><span>{T('From chapter 3 she can be invisible. Listen to her steps and look for burning footprints. The light of the torch or holy water shows her.')}</span></li><li><DoorClosed {...I} /><span>{T('From chapter 3: when you hear heavy steps, hide in a cupboard, under the bed or under the stairs. She must not see you go in.')}</span></li><li><NotebookPen {...I} /><span>{T('Clues tell the story. The notebook keeps them.')}</span></li></ul>
    <table><thead><tr><th>{T('Action')}</th><th>{T('Computer')}</th><th>{T('Phone')}</th></tr></thead><tbody>{CONTROLS.map(([a, b, c]) => <tr key={a}><td>{T(a)}</td><td className={u.touch ? '' : 'mine'}>{T(b)}</td><td className={u.touch ? 'mine' : ''}>{T(c)}</td></tr>)}</tbody></table></div>;
}
function Notes({ u, game }) {
  const [open, setOpen] = useState(''), c = game.chapter, l = u.clues ? u.clues.split(',') : [], all = Object.keys(c.clues).length, hid = Object.keys(c.extra).filter(k => !l.includes(k)), known = who(game.state, c.n), lost = missing(game.state, c.n);
  if (open) return <Reading p={c.papers[open]} n={numberOf(game, open)} id={open} touch={u.touch} close={() => setOpen('')} />;
  return <div className="screen" id="notebook"><Top title={T('Notebook')} close={game.resume} word={T('Go on')} icon={Play} /><p className="now">{T('Now:')} {T(u.goal, { n: u.found })}</p>{u.tally && <p>{T(u.tally, { n: u.found })}</p>}<ul className="score">{(c.notes ? c.notes(game.state) : []).map(([t, ok]) => <li key={t} className={ok ? 'on' : ''}>{ok ? <Check {...I} /> : <Search {...I} />}{T(t)}</li>)}</ul>{Object.keys(LEARNED).some(k => knowsWay(game.state, k)) && <><h2>{T('What she has learned about me')}</h2><ul className="score">{Object.keys(LEARNED).filter(k => knowsWay(game.state, k)).map(k => <li key={k} className="on"><Eye {...I} />{T(LEARNED[k])}</li>)}</ul></>}{c.hintOf && c.hintOf(game.state) && <p className="now">{T(c.hintOf(game.state))}</p>}{u.pages && <Found u={u} />}{known.length + lost.length > 0 && <><h2 id="who">{T('Who is she? {n} of {m}', { n: known.length, m: WHO.length })}</h2><ul className="score">{known.map(k => <li key={k} className="on"><BookOpen {...I} />{T(k)}</li>)}{lost.map(k => <li key={k}><Search {...I} />{T('Still to find:')} {T(k)}</li>)}</ul></>}<h2>{T('Clues: {n} of {m}', { n: l.length, m: all })}</h2>{l.length ? <dl>{l.map(k => <div key={k}><dt>{T(c.clues[k][0])}</dt><dd>{T(c.clues[k][1])}{c.papers && c.papers[k] && <button className="again" onClick={() => setOpen(k)}><BookOpen {...I} />{T('Read it again')}</button>}</dd></div>)}</dl> : <p>{T('Nothing yet. Look closely at things that do not belong here.')}</p>}{hid.length > 0 && <><h2>{T('Hidden clues are still in')}</h2><p>{[...new Set(hid.map(k => T(roomName(c.extra[k]))))].join(', ')}</p></>}</div>;
}
// The numbers of the diary pages, in the order in which they were found
const Found = ({ u }) => <ul className="found">{u.pages.split(',').map(x => { const [i, n] = x.split(':'); return <li key={i}>{T(PAGES[i].date)}<b>{n}</b></li>; })}</ul>;
// Wheels with numbers: the safe has four, the suitcase three. names: a small word or picture under each wheel
function Wheels({ game, names, children, id, word, tried }) {
  const n = names.length, [l, setL] = useState(() => names.map(() => 0)), [at, setAt] = useState(0), [opened] = useState(() => performance.now());
  const turn = (i, d) => { game.click(); setAt(i); setL(l.map((v, k) => k === i ? (v + d + 10) % 10 : v)); }, open = () => { if (performance.now() - opened < 350) return; if (game.chapter.tryCode(game.g, l)) game.resume(); else tried(); };
  useEffect(() => { const f = e => { const d = e.code.match(/^(?:Digit|Numpad)(\d)$/); if (d) { game.click(); setL(l.map((v, k) => k === at ? +d[1] : v)); setAt(Math.min(n - 1, at + 1)); } else if (e.code === 'ArrowLeft') setAt(Math.max(0, at - 1)); else if (e.code === 'ArrowRight') setAt(Math.min(n - 1, at + 1)); else if (e.code === 'ArrowUp') turn(at, 1); else if (e.code === 'ArrowDown') turn(at, -1); else if (e.code === 'Enter' && !(e.target.closest && e.target.closest('button'))) open(); else return; e.preventDefault(); }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); });
  return <div className="lock">{children}<div className="wheels">{l.map((v, i) => <div key={i} className={i === at ? 'on' : ''}><button aria-label={T('Up')} onClick={() => turn(i, 1)}><ChevronUp size={34} aria-hidden="true" /></button><b>{v}</b><button aria-label={T('Down')} onClick={() => turn(i, -1)}><ChevronDown size={34} aria-hidden="true" /></button><small>{names[i]}</small></div>)}</div><Item id={id} icon={LockOpen} onClick={open}>{word}</Item></div>;
}
function Safe({ u, game }) { // on the left the pages with date and number, the player has to put them in order
  const [wrong, setWrong] = useState(0);
  return <div className="screen" id="safe"><Top title={T('The safe')} close={game.resume} /><p>{T('Every page has a date and a number. Put in the numbers: the oldest date first.')}</p><Wheels game={game} names={[T('Oldest'), '', '', T('Newest')]} id="open_safe" word={T('Open the safe')} tried={() => setWrong(wrong + 1)}><Found u={u} /></Wheels><p className="now" role="status">{wrong > 2 ? T('Start with the number of 3 May. Then June, August and October.') : wrong ? T('It stays shut. Look at the dates again.') : ''}</p></div>;
}
// The suitcase: three pictures, three numbers. The pictures do not stand over the wheels, the order is a clue of its own
function Suitcase({ game }) {
  const [wrong, setWrong] = useState(0), [open, setOpen] = useState(''), s = game.state, hint = game.chapter.hintOf(s), l = ['train', 'cake', 'cakeback', 'lines', 'order'].filter(k => s.clues.includes(k));
  return <><div className="screen" id="suitcase"><Top title={T('The father’s suitcase')} close={game.resume} /><p>{T('Each picture is one number. In which order?')}</p><Wheels game={game} names={['', '', '']} id="open_case" word={T('Open the lock')} tried={() => setWrong(wrong + 1)}><div className="pics">{['cake', 'ruler', 'train'].map(k => <svg key={k} viewBox="-46 -40 92 80" aria-hidden="true"><Icon k={k} x={0} y={0} /></svg>)}</div></Wheels><p className="now" role="status">{hint ? T(hint) : wrong ? T('A loud click. She heard that!') : ''}</p>{l.length > 0 && <div id="reads"><span>{T('Read it again')}:</span>{l.map(k => <button key={k} className="again" onClick={() => setOpen(k)}><BookOpen {...I} />{T(game.chapter.clues[k][0])}</button>)}</div>}</div>{open && <Reading p={game.chapter.papers[open]} n={numberOf(game, open)} id={open} close={() => setOpen('')} />}</>;
}
// Chapter 7: the paper at the gate. First a charge, then the thing that proves it wrong
function Proof({ u, game }) {
  const s = game.state, placed = (u.proofs || ',,').split(','), left = s.got.filter(k => !placed.includes(k)), [at, setAt] = useState(Math.max(0, placed.findIndex(p => !p)));
  const give = k => { if (game.chapter.place(game.g, at, k)) { const n = s.placed.findIndex(p => !p); setAt(Math.max(0, n)); if (n < 0) game.resume(); else game.click(); } else game.resume(); };
  return <div className="screen" id="proof"><Top title={T('The paper on the gate')} close={game.resume} /><p>{T('Choose a charge. Then choose the thing that proves it wrong.')}</p><div className="proofs"><ol>{CHARGES.map((c, i) => <li key={c}><button disabled={!!placed[i]} className={placed[i] ? 'gone' : i === at ? 'on' : ''} aria-pressed={i === at} onClick={() => { game.click(); setAt(i); }}>{T(c)}</button></li>)}</ol><div className="things">{left.map(k => <button key={k} className="item" onClick={() => give(k)}><Search {...I} /><span>{T(THINGS[k].name)}</span></button>)}</div></div><p className="now">{T('A wrong thing makes the people angry, and she runs.')}</p></div>;
}
function Paused({ game }) {
  const [open, setOpen] = useState(''); if (open === 'settings') return <Settings close={() => setOpen('')} />;
  return <div className="screen" id="paused"><h1>{T('Paused')}</h1><nav><Item id="resume" icon={Play} onClick={game.resume}>{T('Go on')}</Item><Item id="open_settings" icon={Gear} onClick={() => setOpen('settings')}>{T('Settings')}</Item><Full /><Item id="restart" icon={RotateCcw} onClick={() => game.begin(game.chapter.n, false)}>{T('Start the chapter again')}</Item><Item id="to_title" icon={House} onClick={game.toTitle}>{T('Menu')}</Item></nav></div>;
}
function Over({ u, game }) { return <div className="screen" id="over"><h1>{T(u.caught ? 'It caught you' : 'You fainted')}</h1><p>{T(u.lost)}</p><nav><Item id="again" icon={RotateCcw} onClick={() => game.begin(game.chapter.n, false)}>{T('Try again')}</Item><Item id="to_title" icon={House} onClick={game.toTitle}>{T('Menu')}</Item></nav></div>; }
function Won({ game }) {
  const r = game.result, c = game.chapter, Row = ({ on, children }) => <li className={on ? 'on' : ''}>{on ? <Check {...I} /> : <Star {...I} />}{children}</li>;
  return <div className="screen" id="won"><p className="now">{T('Chapter {n}: {a}', { n: c.n, a: T(c.name) })}</p><h1>{T('Chapter complete')}</h1><Stars n={r.stars} /><ul className="score"><Row on={r.all}><span>{T('Clues found: {n} of {m}', { n: r.clues, m: r.of })}{r.missed.length > 0 && <Missing c={c} l={r.missed} />}</span></Row><Row on={r.fast}>{T('Under {a} minutes', { a: clock(c.target) })}</Row><Row on={r.calm}>{T(c.hunted ? 'The figure never touched you' : 'Fear stayed below three quarters')}</Row></ul><p className="time"><Clock3 {...I} />{T('Time {a}', { a: clock(r.secs) })}{r.record && ', ' + T('a new record')}</p>
    <nav>{c.n === CHAPTERS.length ? <p className="note">{T('This is the end of the story. Thank you for playing.')}</p> : built(c.n + 1) ? <Item id="next" icon={Play} onClick={() => game.begin(c.n + 1)}>{T('Next chapter')}</Item> : <p className="note">{T('Chapter {n}: {a}', { n: c.n + 1, a: T(CHAPTERS[c.n].name) })}. {T('This chapter is still being made')}.</p>}<Item id="again" icon={RotateCcw} onClick={() => game.begin(c.n, false)}>{T('Play again')}</Item><Item id="to_title" icon={House} onClick={game.toTitle}>{T('Menu')}</Item></nav></div>;
}
function Turn({ game }) {
  return <div className="screen" id="turn"><svg viewBox="0 0 120 120" width="110" height="110" aria-hidden="true"><g className="phone"><rect x="40" y="18" width="40" height="76" rx="7" fill="none" stroke="currentColor" strokeWidth="4" /><circle cx="60" cy="85" r="3" fill="currentColor" /></g></svg><h1>{T('Turn your phone sideways')}</h1><p>{T('The game is played with the screen lying wide.')}</p><nav><Full /><button id="anyway" className="item" onClick={game.turnAnyway}><RotateCcw {...I} /><span>{T('My screen does not turn')}<small>{T('Show the game sideways, then turn the phone')}</small></span></button></nav></div>;
}

// Letters, notes, diary pages and the newspaper: they open large on the screen as real paper with the text on it.
// A chapter describes them in "papers": kind (letter, note, back, book, page, child, tape, news, pic), head, lines, sign, number.
import { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { T } from '../game/words';
import Pic from './Pictures';

// A torn or burnt edge: points along the four sides, always the same for the same seed
function edge(seed, deep, n = 26) {
  let q = seed * 7919 + 17; const r = () => (q = (q * 16807) % 2147483647) / 2147483647, l = [], d = () => deep * (0.15 + r() * (r() < 0.18 ? 2.2 : 0.85));
  for (let i = 0; i < n; i++) l.push([i / n * 100, d()]); for (let i = 0; i < n; i++) l.push([100 - d(), i / n * 100]); for (let i = 0; i < n; i++) l.push([100 - i / n * 100, 100 - d()]); for (let i = 0; i < n; i++) l.push([d(), 100 - i / n * 100]);
  return `polygon(${l.map(([x, y]) => `${x.toFixed(2)}% ${y.toFixed(2)}%`).join(',')})`;
}
const EDGE = { letter: 0.35, note: 0.7, back: 0.2, book: 0.25, page: 1.3, child: 1.1, news: 2.4 };
// The picture in the newspaper: the villa in flames, printed in grey dots
const Fire = () => <svg viewBox="0 0 300 190" className="print" aria-hidden="true">
  <defs><linearGradient id="nightsky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b2822" /><stop offset="1" stopColor="#8d8470" /></linearGradient><radialGradient id="glow"><stop offset="0" stopColor="#f3ead2" /><stop offset=".5" stopColor="#d2c6a8" stopOpacity=".7" /><stop offset="1" stopColor="#8d8470" stopOpacity="0" /></radialGradient><pattern id="dots" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(32)"><circle cx="1.6" cy="1.6" r=".85" fill="#1c1914" opacity=".5" /></pattern></defs>
  <rect width="300" height="190" fill="url(#nightsky)" /><ellipse cx="205" cy="62" rx="105" ry="72" fill="url(#glow)" />
  <path d="M150 0c-16 18 12 26 4 46 26-6 14-30 34-46zM214 0c10 20-14 24-4 44 22 0 30-22 58-44z" fill="#3a352c" opacity=".55" />
  <path d="M46 164V86l-8-2 62-34 44 22 40-26 66 34-7 4v80z" fill="#181510" /><path d="M222 164V54l17-28 17 28v110z" fill="#100e0b" /><path d="M66 88v76M126 80v84" stroke="#2e2921" strokeWidth="3" />
  {[[64, 98], [96, 98], [64, 130], [96, 130], [136, 130]].map(([x, y]) => <rect key={x + '-' + y} x={x} y={y} width="13" height="19" fill="#2f2a21" />)}
  {[[158, 92], [186, 92], [208, 92]].map(([x, y]) => <rect key={x} x={x} y={y} width="13" height="21" fill="#fbf4dd" />)}
  <path d="M156 90c-8-18 8-22 4-40 12 10 8 20 16 24 0-14 10-18 8-34 14 14 8 26 16 32 2-10 8-12 8-24 12 14 14 30 6 44z" fill="#f4ebcf" /><path d="M168 90c-4-10 4-14 4-24 8 8 6 14 10 16 2-8 6-10 6-18 8 10 8 18 4 26z" fill="#fffbee" />
  <path d="M192 113v-13c0-3 1-5 2.500-5s2.500 2 2.500 5v13z" fill="#14110d" /><circle cx="194.500" cy="94.500" r="1.900" fill="#14110d" />{/* somebody very tall stands in a burning window */}
  <path d="M0 164h300v26H0z" fill="#1d1a15" />{[20, 33, 118, 270].map(x => <path key={x} d={`M${x} 178v-17c0-4 7-4 7 0v17zM${x + 3.5} 158a3 3 0 1 0 .01 0`} fill="#0c0a08" />)}<rect width="300" height="190" fill="url(#dots)" />
</svg>;

// A cassette with a paper label, on which the child wrote
const Cassette = ({ p }) => <div className="paper tape"><svg viewBox="0 0 400 252" aria-hidden="true"><defs><linearGradient id="shell" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#4a433b" /><stop offset="1" stopColor="#26211c" /></linearGradient></defs>
  <rect x="2" y="2" width="396" height="248" rx="13" fill="url(#shell)" stroke="#0e0b09" strokeWidth="3" /><path d="M78 250l13-42h218l13 42z" fill="#1d1915" stroke="#0e0b09" strokeWidth="2" /><rect x="22" y="18" width="356" height="178" rx="7" fill="#d9caa1" /><rect x="22" y="18" width="356" height="13" rx="6" fill="#8e3b2b" /><path d="M36 74h328M36 104h72M292 104h72" stroke="#8a795a" strokeWidth="1" opacity=".6" />
  <rect x="116" y="88" width="168" height="46" rx="23" fill="#17130f" />{[142, 258].map(x => <g key={x}><circle cx={x} cy="111" r="16" fill="#d8cfba" /><circle cx={x} cy="111" r="9" fill="#17130f" />{[0, 60, 120].map(a => <path key={a} d={`M${x} 96v30`} stroke="#d8cfba" strokeWidth="3" transform={`rotate(${a} ${x} 111)`} />)}</g>)}<path d="M160 100h80v22h-80z" fill="#3b2a1e" />
  {[[14, 12], [386, 12], [14, 240], [386, 240]].map(([x, y]) => <g key={x + '-' + y}><circle cx={x} cy={y} r="5" fill="#8f8674" /><path d={`M${x - 3} ${y}h6`} stroke="#2a251f" strokeWidth="1.5" /></g>)}</svg><h2>{T(p.head)}</h2><p>{T(p.lines[0])}</p></div>;

export function Sheet({ p, n, id }) {
  if (p.kind === 'pic') return <Pic id={id} p={p} />;
  if (p.kind === 'tape') return <Cassette p={p} />;
  const lines = p.lines.map(x => <p key={x}>{T(x)}</p>), cut = { clipPath: edge(p.seed || 3, EDGE[p.kind] || 0.5) };
  if (p.kind === 'book') return <div className="paper book"><div className="leaf left"><h2>{T(p.head)}</h2>{p.first.map(x => <p key={x}>{T(x)}</p>)}</div><div className="leaf"><i className="stubs" />{lines}</div></div>;
  if (p.kind === 'news') return <div className="paper news"><div className="face" style={cut}><header><span>{T(p.date)}</span><b>{T(p.name)}</b><span>{T(p.price)}</span></header><h2>{T(p.head)}</h2><div className="columns"><figure><Fire /><figcaption>{T(p.under)}</figcaption></figure><div>{lines}</div></div></div></div>;
  return <div className={'paper ' + p.kind}><div className="face" style={cut}>{p.head && <h2>{T(p.head)}</h2>}{lines}{p.sign && <p className="sign">{T(p.sign)}</p>}{n ? <b className="number"><svg viewBox="0 0 100 100" aria-hidden="true"><path d="M78 20C58 4 22 8 12 36s6 54 38 56 46-26 40-50S62 6 40 12" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" /></svg><span>{n}</span></b> : null}</div></div>;
}
// over: opened from the notebook. Else the engine opened it, and the game waits
export default function Reading({ p, n, id, touch, close, take }) {
  const [opened] = useState(() => performance.now()), shut = () => { if (performance.now() - opened > 350) close(); };
  const pick = () => { if (performance.now() - opened > 350) take(); };
  useEffect(() => { const f = e => { if (take && e.code === 'KeyT' && !e.repeat) { e.preventDefault(); e.stopPropagation(); pick(); return; } if (['KeyE', 'Enter', 'Space', 'Escape'].includes(e.code) && !e.repeat) { e.preventDefault(); e.stopPropagation(); shut(); } }; const c = () => { if (document.pointerLockElement) shut(); }; /* the mouse is still held by the game: any click closes the paper */ window.addEventListener('keydown', f, true); window.addEventListener('pointerdown', c); return () => { window.removeEventListener('keydown', f, true); window.removeEventListener('pointerdown', c); }; });
  return <div id="reading"><Sheet p={p} n={n} id={id} /><button id="close_paper" onClick={shut}><X size={24} aria-hidden="true" />{T(take ? 'Put it back' : 'Close')}{!touch && <kbd>E</kbd>}</button>{take && <button id="take_paper" onClick={pick}><Check size={24} aria-hidden="true" />{T('Take this photo')}{!touch && <kbd>T</kbd>}</button>}</div>;
}

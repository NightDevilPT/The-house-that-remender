// The settings screen. Every change works at once and is saved.
import { useState } from 'react';
import { ALargeSmall, ArrowLeft, Droplets, Flashlight, Ghost, MapPin, HeartPulse, MousePointer2, Palette, RotateCcw, Sparkles, Speech, Sun, Vibrate, Volume2, VolumeX } from 'lucide-react';
import { CONFIG } from '../game/config';
import { EDGE, TEXT, TORCH } from '../game/colors';
import { T } from '../game/words';
import { portal } from '../game/portal';
import { resetSettings, setSetting } from '../game/settings';
import { setVolume } from '../game/sound';

const Row = ({ icon: P, name, note, children }) => <div className="row"><P size={22} aria-hidden="true" /><div className="what">{T(name)}{note && <small>{T(note)}</small>}</div><div className="ctl">{children}</div></div>;
const Choice = ({ id, name, value, list, set }) => <div className="choice" role="radiogroup" aria-label={T(name)} id={id}>{list.map(([v, t, color]) => <button key={v} role="radio" aria-checked={v === value} data-v={v} onClick={() => set(v)}>{color && <i style={{ background: color }} />}{T(t)}</button>)}</div>;
const colours = l => Object.entries(l).map(([k, c]) => [k, c.name, c.show]), OnOff = [[1, 'On'], [0, 'Off']];

export default function Settings({ close }) {
  const [, again] = useState(0), [opened] = useState(() => performance.now()), v = k => CONFIG[k].value, set = k => n => { setSetting(k, n); setVolume(); again(x => x + 1); }, on = v('sound') && !portal.muted;
  const Range = ({ id, name, k }) => <input type="range" id={id} aria-label={T(name)} min={CONFIG[k].min} max={CONFIG[k].max} step={CONFIG[k].step} value={v(k)} onChange={e => set(k)(+e.target.value)} />;
  return <div className="screen" id="settings">
    <div className="top"><h1>{T('Settings')}</h1><button className="item" id="close" onClick={() => { if (performance.now() - opened > 350) close(); }}><ArrowLeft size={22} aria-hidden="true" />{T('Back')}</button></div>
    <div id="preview" aria-hidden="true" style={{ '--tone': EDGE[v('edge')].edge, '--light': TORCH[v('torch_color')].light, filter: `brightness(${v('brightness')})` }}><p style={{ color: TEXT[v('text_color')].show, fontSize: v('text_size') > 1 ? 24 : 19 }}>{T('Seriously? What is wrong with this door?')}</p></div>
    <Row icon={Droplets} name="Fear colour" note="The light round the screen">{Choice({ id: 'set_edge', name: 'Fear colour', value: v('edge'), list: colours(EDGE), set: set('edge') })}</Row>
    <Row icon={Palette} name="Text colour">{Choice({ id: 'set_text', name: 'Text colour', value: v('text_color'), list: colours(TEXT), set: set('text_color') })}</Row>
    <Row icon={ALargeSmall} name="Text size">{Choice({ id: 'set_size', name: 'Text size', value: v('text_size'), list: [[1, 'Normal'], [2, 'Large']], set: set('text_size') })}</Row>
    <Row icon={Flashlight} name="Torch light">{Choice({ id: 'set_torch', name: 'Torch light', value: v('torch_color'), list: colours(TORCH), set: set('torch_color') })}</Row>
    <Row icon={Sun} name="Brightness">{Range({ id: 'set_brightness', name: 'Brightness', k: 'brightness' })}</Row>
    <Row icon={on ? Volume2 : VolumeX} name="Sound" note={portal.muted ? 'Muted by CrazyGames' : ''}>{Choice({ id: 'set_sound', name: 'Sound', value: v('sound'), list: OnOff, set: set('sound') })}{Range({ id: 'set_volume', name: 'Volume', k: 'volume' })}</Row>
    <Row icon={Speech} name="Voices" note="The text is always there">{Choice({ id: 'set_voices', name: 'Voices', value: v('voices'), list: OnOff, set: set('voices') })}</Row>
    <Row icon={Ghost} name="Sudden scares">{Choice({ id: 'set_scares', name: 'Sudden scares', value: v('scares'), list: [[2, 'Normal'], [1, 'Fewer'], [0, 'Off']], set: set('scares') })}</Row>
    <Row icon={Vibrate} name="Screen shake">{Choice({ id: 'set_shake', name: 'Screen shake', value: v('shaking'), list: OnOff, set: set('shaking') })}</Row>
    <Row icon={MousePointer2} name="Look speed">{Range({ id: 'set_look', name: 'Look speed', k: 'look_speed' })}</Row>
    <Row icon={MapPin} name="Guide arrow" note="Shows where to go next">{Choice({ id: 'set_guide', name: 'Guide arrow', value: v('guide'), list: OnOff, set: set('guide') })}</Row>
    <Row icon={Sparkles} name="Glow on things" note="Shows what you can take or read">{Choice({ id: 'set_glow', name: 'Glow on things', value: v('glow'), list: [[2, 'Strong'], [1, 'Normal'], [0, 'Off']], set: set('glow') })}</Row>
    <Row icon={HeartPulse} name="Easy mode" note="Fear grows slower">{Choice({ id: 'set_easy', name: 'Easy mode', value: v('easy'), list: OnOff, set: set('easy') })}</Row>
    <button id="settings_reset" className="item" onClick={() => { resetSettings(); setVolume(); again(x => x + 1); }}><RotateCcw size={20} aria-hidden="true" />{T('Back to the start values')}</button>
  </div>;
}

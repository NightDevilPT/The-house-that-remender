// The window of the first visit: the warning, a tick and "Continue". It comes back only when the terms have changed.
// Not in the CrazyGames build: that site wants a quick start, so there "I understand, play" on the start screen does the same.
import { useState } from 'react';
import { Check, TriangleAlert } from 'lucide-react';
import { SETUP } from '../game/setup';
import { T } from '../game/words';
import Terms, { accept, accepted } from './Terms';

export const mustAgree = () => SETUP.portal !== 'crazygames' && !accepted();
export default function Agree({ done }) {
  const [yes, setYes] = useState(false), [page, setPage] = useState('');
  if (page) return <Terms key={page} page={page} close={() => setPage('')} />;
  const link = (id, name) => <button className="link" onClick={() => setPage(id)}>{T(name)}</button>;
  return <div className="screen" id="agree"><div role="dialog" aria-modal="true" aria-labelledby="agree_title">
    <h2 id="agree_title"><TriangleAlert size={22} aria-hidden="true" />{T('Before you enter')}</h2>
    <p>{T('This is a horror game for players aged 13 or more. It has darkness, sudden scares, loud sounds and flickering light, which can cause seizures in some people.')}</p>
    <div className="tick"><input type="checkbox" id="agree_tick" checked={yes} onChange={e => setYes(e.target.checked)} /><label htmlFor="agree_tick">{T('I understand the warning and agree to the terms.')}</label></div>
    <p className="pages">{link('terms', 'Terms and conditions')} {link('privacy', 'Privacy')}</p>
    <button className="item" id="agree_go" disabled={!yes} onClick={() => { accept(); done(); }}><Check size={22} aria-hidden="true" />{T('Agree and continue')}</button>
  </div></div>;
}

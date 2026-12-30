'use client';

import './systems.css';
import { useState } from 'react';
import { systems, ui, type Lang } from '@/content/site';

type System = (typeof systems)[number];
/** The department each system belongs to, in the same branch colours as the story above. The rest serve every department. */
const lane: Record<string, string> = { contracts: 'money', nursery: 'stock', transport: 'gate', crews: 'site', finance: 'money', irrigation: 'site', cameras: 'gate' };
const laneOf = (id: string) => lane[id] ?? 'main';

function Picture({ s, lang, on }: { s: System; lang: Lang; on?: boolean }) {
  return (
    <div className={`pic ${on ? 'on' : ''}`} data-c={laneOf(s.id)}>
      <img src={`/systems/${s.id}.webp`} width={1500} height={1150} alt="" loading="lazy" />
      <div className="proof">
        <b>{s.card.title[lang]}</b>
        <dl>{s.card.rows.map((r) => <div key={r.t.en}><dt>{r.t[lang]}</dt><dd className={r.tone}>{r.v[lang]}</dd></div>)}</dl>
        <small>{ui[lang].photo}</small>
      </div>
    </div>
  );
}

export function Systems({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState(systems[0].id);
  // On phones, closing a tall item above can push the tapped one off the screen, so bring it back.
  const pick = (id: string, button: HTMLElement) => {
    setOpen(id);
    setTimeout(() => { const y = button.getBoundingClientRect().top; if (y < 70) scrollBy({ top: y - 84 }); }, 470);
  };
  return (
    <div className="sys">
      <div className="tree">
        <svg className="join" viewBox="0 0 60 90" aria-hidden="true">{['stock', 'gate', 'site', 'money'].map((c, i) => <path key={c} data-c={c} d={`M${4 + i * 17} 0 C${4 + i * 17} 45 12 40 12 90`} />)}</svg>
        <ul>{systems.map((s) => (
        <li key={s.id} data-c={laneOf(s.id)} className={s.id === open ? 'open' : ''}>
          <svg className="twig" viewBox="0 0 60 40" aria-hidden="true"><path d="M12 0 C12 30 26 36 48 36" /></svg><i className="node" aria-hidden="true" />
          <h3><button type="button" aria-expanded={s.id === open} aria-controls={`sys-${s.id}`} onClick={(e) => pick(s.id, e.currentTarget)}>
            <img src={`/systems/${s.id}-s.webp`} width={200} height={142} alt="" loading="lazy" />{s.name[lang]}
          </button></h3>
          <div id={`sys-${s.id}`} className="fold"><div>
            <Picture s={s} lang={lang} />
            <p>{s.what[lang]}</p>
            <p className="when"><b>{ui[lang].example}</b>{s.when[lang]}</p>
          </div></div>
        </li>
        ))}</ul>
      </div>
      <div className="big-pic">{systems.map((s) => <Picture key={s.id} s={s} lang={lang} on={s.id === open} />)}</div>
    </div>
  );
}

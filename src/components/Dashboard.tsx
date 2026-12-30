'use client';

import { useState, type KeyboardEvent } from 'react';
import { fmt, type Lang } from '@/content/site';
import { screens, tasks, week, words, type Figure, type Line, type ScreenId, type Table } from '@/content/dashboard';
import './dashboard.css';

const icons: Record<ScreenId, string> = {
  today: 'M4 4h7v7H4zM13 4h7v4h-7zM13 10h7v10h-7zM4 13h7v7H4z',
  projects: 'M12 21s7-6.2 7-11a7 7 0 0 0-14 0c0 4.8 7 11 7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  stock: 'M12 21v-9M12 12C12 7 8 5 4 5c0 5 3 7 8 7zM12 15c0-4 3-6 8-6 0 4-3 6-8 6z',
  crew: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 4.5a3.5 3.5 0 0 1 0 6M18 14.5c2.3.8 3.5 2.7 3.5 5.5',
  finance: 'M3 6h18v12H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6.5 9v0M17.5 15v0',
  camera: 'M3 7l14-3 1.5 6-14 3zM8 12.5V17H3M18.5 7l2.5-.5',
};

const Bar = ({ bar }: { bar: NonNullable<Line['bar']> }) => (
  <span className="desk-bar" aria-hidden="true">
    {bar.parts.map((p, i) => <i key={i} className={p.late ? 'late' : ''} style={{ width: `${(p.v / bar.of) * 100}%` }} />)}
    {bar.mark !== undefined && <em style={{ insetInlineStart: `${(bar.mark / bar.of) * 100}%` }} />}
  </span>
);

function Lines({ table, lang }: { table: Table; lang: Lang }) {
  return (
    <section className="desk-card desk-table">
      <header><h3>{table.title[lang]}</h3>{table.key && <p className="desk-key">{table.key.map((k) => <span key={k.t.en}><i className={k.kind} />{k.t[lang]}</span>)}</p>}</header>
      <div role="table" aria-label={table.title[lang]}>
        <div role="row" className="head">{table.head.map((h) => <span role="columnheader" key={h.en}>{h[lang]}</span>)}</div>
        {table.lines.map((l, i) => (
          <div role="row" key={i}>
            <span role="cell" className="name"><b>{l.name[lang]}</b>{l.bar && l.note && <small>{l.note[lang]}</small>}</span>
            <span role="cell" className="mid">{l.bar ? <Bar bar={l.bar} /> : l.note?.[lang]}</span>
            <span role="cell" className="num">{typeof l.value === 'number' ? fmt(lang, l.value) : l.value?.[lang]}</span>
            <span role="cell" className={`state ${l.tone ?? ''}`}>{l.state?.[lang]}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Dashboard({ lang }: { lang: Lang }) {
  const [on, setOn] = useState<ScreenId>('today');
  const s = screens.find((x) => x.id === on)!;
  const open = (id: ScreenId) => {
    setOn(id);
    const tab = document.getElementById(`tab-${id}`);
    tab?.focus({ preventScroll: true });
    tab?.scrollIntoView({ block: 'nearest', inline: 'center' });
  };
  const move = (e: KeyboardEvent) => {
    const next = lang === 'ar' ? 'ArrowLeft' : 'ArrowRight', back = lang === 'ar' ? 'ArrowRight' : 'ArrowLeft';
    const step = e.key === 'ArrowDown' || e.key === next ? 1 : e.key === 'ArrowUp' || e.key === back ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    open(screens[(screens.indexOf(s) + step + screens.length) % screens.length].id);
  };
  const figure = (f: Figure) => <><b className={f.late ? 'late' : ''}>{fmt(lang, f.n)}</b><span>{f.label[lang]}</span></>;
  const top = Math.max(...week.map((d) => d.v));

  return (
    <div className="desk">
      <div className="desk-side">
        <div role="tablist" aria-label={words.tabs[lang]} onKeyDown={move}>
          {screens.map((x) => (
            <button key={x.id} id={`tab-${x.id}`} type="button" role="tab" aria-selected={x.id === on} aria-controls="desk-screen" tabIndex={x.id === on ? 0 : -1} onClick={() => open(x.id)}>
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d={icons[x.id]} /></svg>{x.name[lang]}
              {x.alerts && <em><span className="sr-only">{words.alerts[lang]} </span>{fmt(lang, x.alerts)}</em>}
            </button>
          ))}
        </div>
        <p><b>{words.owner[lang]}</b>{words.access[lang]}</p>
      </div>

      <div id="desk-screen" role="tabpanel" aria-labelledby={`tab-${on}`} className={`desk-main ${on}`} key={on}>
        <div className="desk-top"><p><b>{s.name[lang]}</b><span>{s.ask[lang]}</span></p><time>{words.now[lang]}</time></div>
        <div className="desk-figures">
          {s.figures.map((f) => { const go = f.go; return go ? <button key={f.label.en} type="button" onClick={() => open(go)}>{figure(f)}</button> : <p key={f.label.en}>{figure(f)}</p>; })}
        </div>
        <div className="desk-grid">
          <Lines table={s.table} lang={lang} />
          {s.side && (
            <section className="desk-card desk-detail"><header><h3>{s.side.title[lang]}</h3></header>
              <dl>{s.side.rows.map((r) => <div key={r.a.en}><dt>{r.a[lang]}</dt><dd className={r.late ? 'late' : ''}>{r.b[lang]}</dd></div>)}</dl>
              <p>{s.side.note[lang]}</p>
            </section>
          )}
          {on === 'today' && <>
            <section className="desk-card desk-tasks"><header><h3>{words.tasks[lang]}</h3><em>{fmt(lang, tasks.length)}</em></header>
              <ul>{tasks.map((k) => <li key={k.title.en}><button type="button" onClick={() => open(k.go)}><span><b>{k.title[lang]}</b><small>{k.body[lang]}</small></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button></li>)}</ul>
            </section>
            <section className="desk-card desk-week"><header><h3>{words.week[lang]}</h3></header>
              <ol>{week.map((d, i) => <li key={d.d.en} className={i === week.length - 1 ? 'now' : ''}><b>{fmt(lang, d.v)}</b><i style={{ height: `${(d.v / top) * 100}%` }} /><span>{d.d[lang]}</span></li>)}</ol>
            </section>
          </>}
        </div>
      </div>
    </div>
  );
}

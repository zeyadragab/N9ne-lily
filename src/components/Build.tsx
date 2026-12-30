'use client';

import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { flow, ui, type Lane, type Lang, type T } from '@/content/site';

/* The branch tree. Every step draws one stretch of it in a 100 x 100 box that stretches to the step's height,
   so each path has to start where the one above it ended. Lanes sit at 14, 38, 62 and 86, the trunk at 50. */
type Line = { d: string; c: Lane | 'main' | 'paper' };
type Node = { x: number; y: number; c: Lane | 'main' | 'paper'; big?: boolean; bad?: boolean };
const X: Record<Lane, number> = { stock: 14, gate: 38, site: 62, money: 86 }, LANES = Object.keys(X) as Lane[];
const each = (f: (x: number, i: number) => string): Line[] => LANES.map((c, i) => ({ c, d: f(X[c], i) }));
const tree: { lines: Line[]; nodes: Node[] }[] = [
  // Four departments, four copies: nothing connects them.
  { lines: each((x, i) => `M${x} ${16 + i * 5} V100`), nodes: LANES.map((c, i) => ({ x: X[c], y: 16 + i * 5, c })) },
  // The same number is copied back and forth.
  { lines: [
    { c: 'stock', d: 'M14 0 C14 22 62 20 62 44 S14 72 14 100' }, { c: 'gate', d: 'M38 0 C38 20 86 26 86 50 S38 78 38 100' },
    { c: 'site', d: 'M62 0 C62 22 14 24 14 50 S62 76 62 100' }, { c: 'money', d: 'M86 0 C86 26 38 26 38 56 S86 80 86 100' },
  ], nodes: [{ x: 62, y: 44, c: 'stock', bad: true }, { x: 14, y: 50, c: 'site', bad: true }, { x: 38, y: 56, c: 'money', bad: true }] },
  // One screen: the four lines join.
  { lines: [...each((x) => `M${x} 0 C${x} 26 50 20 50 48`), { c: 'main', d: 'M50 48 V100' }], nodes: [{ x: 50, y: 48, c: 'main', big: true }] },
  // One approval reaches every department by itself.
  { lines: [{ c: 'main', d: 'M50 0 V14' }, ...each((x) => `M50 14 C50 34 ${x} 24 ${x} 44 V100`)], nodes: [{ x: 50, y: 14, c: 'main', big: true }, ...LANES.map((c, i) => ({ x: X[c], y: 50 + i * 9, c }))] },
  // Paper and system run side by side, and are compared.
  { lines: [...each((x) => `M${x} 0 C${x} 16 50 10 50 22`), { c: 'main', d: 'M50 22 C50 32 32 28 32 38 V66 C32 78 50 72 50 84 V100' }, { c: 'paper', d: 'M50 22 C50 32 68 28 68 38 V66 C68 78 50 72 50 84' }, ...[43, 52, 61].map((y): Line => ({ c: 'paper', d: `M32 ${y} H68` }))],
    nodes: [{ x: 50, y: 22, c: 'main' }, ...[43, 52, 61].flatMap((y): Node[] => [{ x: 32, y, c: 'main' }, { x: 68, y, c: 'paper', bad: y === 52 }]), { x: 50, y: 84, c: 'main' }] },
  // One system, and room for the next forms.
  { lines: [{ c: 'main', d: 'M50 0 V50' }, ...each((x) => `M50 50 C50 74 ${x} 66 ${x} 100`)], nodes: [{ x: 50, y: 50, c: 'main', big: true }] },
];

const Branch = () => <svg className="ico" viewBox="0 0 16 16" aria-hidden="true"><circle cx="4" cy="3" r="1.7" /><circle cx="4" cy="13" r="1.7" /><circle cx="12" cy="5" r="1.7" /><path d="M4 4.7v6.6M12 6.7c0 3-8 1.6-8 4.6" /></svg>;
const Dot = ({ lane }: { lane: Lane }) => <i className="lane" data-c={lane} aria-hidden="true" />;

/** How a system is made, told as a branch tree: four copies of one paper become one screen, then one system. */
export function Build({ lang }: { lang: Lang }) {
  const list = useRef<HTMLOListElement>(null);
  const t = (v: T) => v[lang], num = (n: number) => n.toLocaleString(lang === 'ar' ? 'ar-EG' : 'en-US');
  const { paper, copies, screen, effects, invoice, trial, board } = flow;

  useEffect(() => {
    const html = document.documentElement, rows = [...list.current!.children] as HTMLElement[], how = list.current!.closest('section')!, end = how.nextElementSibling!; // the dark board runs on through the systems
    const still = !html.classList.contains('motion');
    const evening = document.querySelector('.finale .time'); // the bar turns solid as soon as the 7:00 scene slides under it
    let id = 0;
    // The tree grows with the scroll: a bright copy of each stretch is uncovered down to a line at 62% of the screen.
    const draw = () => {
      id = 0;
      const s = how.getBoundingClientRect(), line = innerHeight * 0.62;
      html.classList.toggle('deep', (evening ?? how).getBoundingClientRect().top < 68 && end.getBoundingClientRect().bottom > 60);
      if (still || s.top > innerHeight || s.bottom < 0) return;
      rows.forEach((r) => {
        const b = r.getBoundingClientRect(), k = Math.min(1, Math.max(0, (line - b.top) / b.height));
        r.style.setProperty('--r', k.toFixed(4));
        r.classList.toggle('live', k > 0 && k < 1);
        if (b.top < innerHeight * 0.68) r.classList.add('seen');
      });
    };
    const ask = () => { id ||= requestAnimationFrame(draw); };
    draw();
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
    return () => { cancelAnimationFrame(id); removeEventListener('scroll', ask); removeEventListener('resize', ask); html.classList.remove('deep'); };
  }, []);

  const parts: ReactNode[] = [
    <div key="p" className="paper"><header><b>{t(paper.title)}</b><span>{t(paper.stamp)}</span></header>
      <dl>{paper.rows.map((r) => <div key={r.a.en}><dt>{t(r.a)}</dt><dd>{t(r.b)}</dd></div>)}</dl>
      <p className="ink">{t(paper.sign)}<svg viewBox="0 0 120 34" aria-hidden="true"><path d="M4 24c10-22 16-22 14-4s8 6 14-6 8 14 16 4 8-12 14-2 10 6 18-2 18-10 34-4" /></svg></p></div>,

    <div key="c" className="card"><header><b>{t(copies.title)}</b></header>
      <ul className="diff">{copies.rows.map((r) => <li key={r.lane} className={r.warn ? 'bad' : ''}><Dot lane={r.lane} /><span>{t(r.a)}</span><b>{t(r.b)}</b><em>{r.warn && t(r.warn)}</em></li>)}</ul></div>,

    <div key="s" className="card form"><header><b>{t(screen.title)}</b></header>
      <dl><div><dt>{t(screen.project)}</dt><dd className="pick">{t(screen.projectV)}</dd></div><div><dt>{t(screen.item)}</dt><dd className="pick">{t(screen.itemV)}</dd></div>
        <div className="full"><dt>{t(screen.qty)}</dt><dd>{t(screen.qtyV)}</dd><div className="free" aria-hidden="true"><i /></div><small>{t(screen.free)}</small></div></dl>
      <p className="go">{t(screen.ok)}</p></div>,

    <div key="i" className="pairup">
      <ul className="effects">{effects.map((e) => <li key={e.lane}><Dot lane={e.lane} /><span>{t(flow.lanes[e.lane])}</span><b>{t(e.a)}</b><time>{t(e.t)}</time></li>)}</ul>
      <div className="invoice"><header><div><b>{t(invoice.title)}</b><span>{t(invoice.no)}</span></div><p className="wait">{t(invoice.state)}</p></header>
        <p>{t(invoice.to)}</p>
        <table><thead><tr>{invoice.head.map((h) => <th key={h.en} scope="col">{t(h)}</th>)}</tr></thead><tbody><tr>{invoice.line.map((l) => <td key={l.en}>{t(l)}</td>)}</tr></tbody></table>
        <p className="total"><span>{t(invoice.total)}</span><b>{t(invoice.sum)}</b></p>
        <p className="from"><Branch />{t(invoice.from)}</p></div></div>,

    <div key="t" className="card"><header><b>{t(trial.title)}</b></header>
      <table className="versus"><thead><tr><td /><th scope="col">{t(trial.paper)}</th><th scope="col">{t(trial.system)}</th><td /></tr></thead>
        <tbody>{trial.rows.map((r) => <tr key={r.n.en} className={r.gap ? 'bad' : ''}><th scope="row">{t(r.n)}</th><td>{t(r.p)}</td><td>{t(r.s)}</td><td>{t(r.gap ?? trial.same)}</td></tr>)}</tbody></table></div>,

    <div key="b" className="card board"><header><b>{t(board.title)}</b><span className="live-tag">{t(board.live)}</span></header>
      <ul className="tiles">{board.tiles.map((k) => <li key={k.a.en}><b>{t(k.b)}</b><span>{t(k.a)}</span></li>)}</ul>
      <div className="split"><div><h4>{t(board.chart)}</h4>
        <ol className="bars">{board.days.map((d) => <li key={d.d.en} tabIndex={0} aria-label={`${t(d.d)}: ${num(d.v)}`}><b>{num(d.v)}</b><i style={{ '--h': d.v / 5000 } as CSSProperties} /><span>{t(d.d)}</span></li>)}</ol></div>
        <div><h4>{t(board.log)}</h4><ol className="log">{[...effects].reverse().map((e) => <li key={e.lane}><Dot lane={e.lane} /><span>{t(e.a)}</span><time>{t(e.t)}</time></li>)}</ol></div></div></div>,
  ];

  return (
    <div className="flow">
      <ul className="legend">{LANES.map((l) => <li key={l}><Dot lane={l} />{t(flow.lanes[l])}</li>)}</ul>
      <ol className="steps" ref={list}>{flow.steps.map((s, i) => (
        <li key={s.title.en} className="step">
          <div className="tell">
            <p className="tag"><Branch />{t(s.state)}<span>{num(i + 1)} / {num(6)}</span></p>
            <h3>{t(s.title)}</h3><p>{t(s.body)}</p>
            <p className="gets"><b>{ui[lang].gets}</b>{t(s.gets)}</p>
          </div>
          <div className="graph" aria-hidden="true">
            {(i > 1 ? ['dim', 'lit', 'run'] : ['dim', 'lit apart']).map((k) => <svg key={k} className={k} viewBox="0 0 100 100" preserveAspectRatio="none">{tree[i].lines.map((l) => <path key={l.d} d={l.d} data-c={l.c} />)}</svg>)}
            {tree[i].nodes.map((n) => <i key={`${n.x}-${n.y}`} data-c={n.c} className={`${n.big ? 'big' : ''} ${n.bad ? 'bad' : ''}`} style={{ insetInlineStart: `${n.x}%`, top: `${n.y}%`, '--y': n.y / 100 } as CSSProperties} />)}
            {i === 0 && LANES.map((l, k) => <span key={l} style={{ insetInlineStart: `${X[l]}%`, top: `${16 + k * 5}%` }}>{t(flow.lanes[l])}</span>)}
          </div>
          <div className="made">
            {parts[i]}
            <ul className="notes">{flow.notes[i].map((n) => <li key={n.q.en}><b>{t(n.q)}</b>{n.a && <span>{t(n.a)}</span>}</li>)}</ul>
          </div>
        </li>
      ))}</ol>
      <p className="sample">{ui[lang].sample}</p>
    </div>
  );
}

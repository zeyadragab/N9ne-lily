import './worktree.css';
import { home, ui, type Lang } from '@/content/site';
import { branches, projects, type Branch } from '@/content/projects';

/* Every row draws its stretch of the tree in a 100 x 100 box that stretches to the row's height, so lines meet at 0 and 100.
   The trunk runs at 8. A branch leaves the root, runs down to its last project, then merges back into the trunk. */
type Rail = Branch | 'main';
type Line = { c: Rail; d: string };
const X: Record<Rail, number> = { main: 8, web: 36, sys: 64, ai: 92 }, KINDS: Branch[] = ['web', 'sys', 'ai'];
const last = projects.length - 1;
const ends = (b: Branch) => projects.findLastIndex((p) => p.branch === b);

function lines(row: number): Line[] {
  const out: Line[] = [{ c: 'main', d: `M8 0 V${row === last ? 94 : 100}` }];
  for (const b of KINDS) {
    const x = X[b], end = ends(b);
    if (row === last && end === last) out.push({ c: b, d: `M${x} 0 V62 C${x} 84 8 72 8 94` });
    else if (row <= end) out.push({ c: b, d: `M${x} 0 V100` });
    else if (row === end + 1) out.push({ c: b, d: `M${x} 0 C${x} 24 8 14 8 38` });
  }
  return out;
}
const fork: Line[] = [{ c: 'main', d: 'M8 12 V100' }, ...KINDS.map((b): Line => ({ c: b, d: `M8 12 C8 64 ${X[b]} 40 ${X[b]} 100` }))];

const Rails = ({ draw }: { draw: Line[] }) => ['faint', 'grow'].map((k) => (
  <svg key={k} className={k} viewBox="0 0 100 100" preserveAspectRatio="none">{draw.map((l) => <path key={l.c} d={l.d} data-b={l.c} />)}</svg>
));

export function Visit({ lang, name, url, login }: { lang: Lang; name: string; url: string; login?: boolean }) {
  const c = ui[lang], label = login ? c.open : c.visit;
  return (
    <a className="visit" href={url} target="_blank" rel="noopener noreferrer" aria-label={`${label}: ${name}, ${login ? `${c.login}, ` : ''}${c.newTab}`}>
      {label}<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 10 10 2M3.5 2H10v6.5" /></svg>
    </a>
  );
}

/** Our work as a git tree: three branches off one trunk, one commit per project, with a link to its website when it has one. */
export function WorkTree({ lang }: { lang: Lang }) {
  const c = ui[lang];
  return (
    <>
      <div className="root" aria-hidden="true"><div className="git"><Rails draw={fork} /><i className="trunk" data-b="main" style={{ insetInlineStart: '8%', top: '12%' }} /></div></div>
      <ol>{projects.map((p, i) => {
        const page = `${home(lang)}work/${p.slug}/`, shot = p.shots[0];
        return (
          <li key={p.slug} className="commit">
            <div className="git" aria-hidden="true">
              <Rails draw={lines(i)} />
              <i className="dot" data-b={p.branch} style={{ insetInlineStart: `${X[p.branch]}%` }} />
              {i === last && <i className="trunk" data-b="main" style={{ insetInlineStart: '8%', top: '94%' }} />}
            </div>
            <div className="commit-body">
              <div>
                {projects[i - 1]?.branch !== p.branch && <p className="ref" data-b={p.branch}>{branches[p.branch][lang]}</p>}
                <h3><a href={page}>{p.name[lang]}</a></h3>
                <p>{p.kind[lang]}</p>
                <p className="about-it">{p.summary[lang]}</p>
                <div className="goto">
                  {p.url && <Visit lang={lang} name={p.name[lang]} url={p.url} login={p.login} />}
                  <a className="link" href={page} aria-label={`${c.details}: ${p.name[lang]}`}>{c.details}</a>
                  {(!p.url || p.login) && <small>{p.url ? c.login : c.closed}</small>}
                </div>
              </div>
              <a className="shot" href={page} tabIndex={-1} aria-hidden="true" style={{ aspectRatio: Math.max(1.6, shot.w / shot.h) }}><img src={shot.src} width={shot.w} height={shot.h} alt="" loading="lazy" /></a>
            </div>
          </li>
        );
      })}</ol>
    </>
  );
}

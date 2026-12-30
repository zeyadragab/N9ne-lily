import { home, ui, type Lang } from '@/content/site';
import { projects } from '@/content/projects';
import { End, Header } from './Chrome';
import { Visit } from './WorkTree';

export function ProjectPage({ lang, slug }: { lang: Lang; slug: string }) {
  const c = ui[lang];
  const i = projects.findIndex((p) => p.slug === slug);
  const p = projects[i];
  const next = projects[(i + 1) % projects.length];
  return (
    <>
      <Header lang={lang} path={`work/${slug}/`} />
      <main id="main" className="wrap project">
        <a className="link" href={`${home(lang)}#work`}>{c.back}</a>
        <div className="intro"><div><h1>{p.name[lang]}</h1><p className="kind">{p.kind[lang]}</p></div><div><p className="body">{p.summary[lang]}</p>{p.url && <p className="go-visit"><Visit lang={lang} name={p.name[lang]} url={p.url} login={p.login} /></p>}</div></div>
        <figure className="lead"><img src={p.shots[0].src} width={p.shots[0].w} height={p.shots[0].h} alt={p.shots[0].alt[lang]} /></figure>
        <div className="facts">
          <section><h2>{c.does}</h2><ul>{p.does[lang].map((d) => <li key={d}>{d}</li>)}</ul></section>
          <section className="foryou"><h2>{c.forYou}</h2><p>{p.forYou[lang]}</p></section>
        </div>
        <div className="more">{p.shots.slice(1).map((s) => <figure key={s.src} className={s.phone ? 'tall' : ''}><img src={s.src} width={s.w} height={s.h} alt={s.alt[lang]} loading="lazy" /><figcaption>{s.alt[lang]}</figcaption></figure>)}</div>
        <p className="note"><b>{c.status}</b> {p.note[lang]}</p>
        <a className="next" href={`${home(lang)}work/${next.slug}/`}><span>{c.next}</span><b>{next.name[lang]}</b></a>
      </main>
      <End lang={lang} />
    </>
  );
}

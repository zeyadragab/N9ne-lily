import { ui, type Lang } from '@/content/site';
import { Build } from './Build';
import { End, Header } from './Chrome';
import { Journey } from './Journey';
import { Systems } from './Systems';
import { WorkTree } from './WorkTree';

export function Home({ lang }: { lang: Lang }) {
  const c = ui[lang];
  return (
    <>
      <Header lang={lang} />
      <main id="main">
        <Journey lang={lang} />
        <div className="rest-of-page">
          <section id="how" className="how" aria-labelledby="how-t"><div className="wrap">
            <h2 id="how-t">{c.howTitle}</h2>
            <p className="body">{c.howBody}</p>
            <Build lang={lang} />
          </div></section>
          <section id="systems" className="index" aria-labelledby="sys-t"><div className="wrap">
            <h2 id="sys-t">{c.indexTitle}</h2>
            <p className="body">{c.indexBody}</p>
            <Systems lang={lang} />
          </div></section>
          <section id="work" className="wrap work" aria-labelledby="work-t">
            <h2 id="work-t">{c.workTitle}</h2>
            <p className="body">{c.workBody}</p>
            <WorkTree lang={lang} />
          </section>
        </div>
      </main>
      <End lang={lang} />
    </>
  );
}

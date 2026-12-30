import { home, socials, ui, whatsappNumber, type Lang } from '@/content/site';
import { SitePlan } from './SitePlan';

export function WhatsApp({ lang, light }: { lang: Lang; light?: boolean }) {
  const c = ui[lang];
  if (!whatsappNumber) return <span className={`btn off ${light ? 'light' : ''}`}>{c.noNumber}</span>;
  return <a className={`btn ${light ? 'light' : ''}`} href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(c.waText)}`} target="_blank" rel="noopener noreferrer">{c.whatsapp}</a>;
}

export const Logo = () => <span className="logo" dir="ltr">N<em>9</em>ne</span>;

export function Header({ lang, path = '' }: { lang: Lang; path?: string }) {
  const c = ui[lang];
  const other: Lang = lang === 'ar' ? 'en' : 'ar';
  return (
    <>
      <a className="skip" href="#main">{c.skip}</a>
      <header className="top">
        <a href={home(lang)} aria-label="N9ne"><Logo /></a>
        <nav aria-label={lang === 'ar' ? 'القائمة' : 'Menu'}>
          <a href={`${home(lang)}#how`}>{c.how}</a><a href={`${home(lang)}#systems`}>{c.systems}</a><a href={`${home(lang)}#work`}>{c.work}</a>
        </nav>
        <a className="lang" href={`${home(other)}${path}`} lang={other} hrefLang={other}>{c.switchTo}</a>
      </header>
    </>
  );
}

const icons = {
  instagram: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4.2" /><circle cx="17.2" cy="6.8" r=".6" fill="currentColor" /></>,
  facebook: <path d="M14 21v-7.5h2.8l.5-3.3H14V8.3c0-1 .5-1.8 1.9-1.8h1.5V3.6s-1.3-.2-2.5-.2c-2.7 0-4.3 1.6-4.3 4.4v2.4H7.7v3.3h2.9V21z" />,
  linkedin: <><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M7.5 10.5V17M11.5 17v-6.5M11.5 13.3c0-1.7 1.1-2.8 2.6-2.8s2.4 1 2.4 2.8V17" /><circle cx="7.5" cy="7.4" r=".6" fill="currentColor" /></>,
};

function Socials({ lang }: { lang: Lang }) {
  const c = ui[lang];
  return (
    <ul className="social">{socials.map(({ id, name, url }) => {
      const inside = <><svg viewBox="0 0 24 24" aria-hidden="true">{icons[id]}</svg><span lang="en">{name}</span></>;
      return <li key={id}>{url
        ? <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`${name}, ${c.newTab}`}>{inside}</a>
        : <span className="unset">{inside}<small>{c.soon}</small></span>}</li>;
    })}</ul>
  );
}

export function End({ lang }: { lang: Lang }) {
  const c = ui[lang];
  return (
    <footer className="end" id="contact">
      <div className="wrap">
        <div className="invite">
          <div><h2>{c.endTitle}</h2><p>{c.endBody}</p><WhatsApp lang={lang} light /></div>
          <SitePlan />
        </div>
        <div className="foot">
          <section id="about" className="about" aria-labelledby="about-t">
            <h3 id="about-t">{c.aboutTitle}</h3>
            <p>{c.aboutBody}</p>
            <p className="by"><b>{c.founder}</b><span>{c.founderRole}</span>{c.founderNote}</p>
          </section>
          <nav aria-labelledby="explore-t">
            <h3 id="explore-t">{c.explore}</h3>
            <ul><li><a href={`${home(lang)}#how`}>{c.how}</a></li><li><a href={`${home(lang)}#systems`}>{c.systems}</a></li><li><a href={`${home(lang)}#work`}>{c.work}</a></li></ul>
          </nav>
          <section aria-labelledby="follow-t"><h3 id="follow-t">{c.follow}</h3><Socials lang={lang} /></section>
        </div>
        <div className="sig"><Logo /><a href="#">{c.top}</a></div>
      </div>
    </footer>
  );
}

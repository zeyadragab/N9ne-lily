'use client';

import { useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { chapters, fmt, ui, type Lang } from '@/content/site';
import { Dashboard } from './Dashboard';
import { scenes } from './Scenes';
import type { World } from './world';

gsap.registerPlugin(useGSAP, ScrollTrigger);
gsap.config({ nullTargetWarn: false }); // not every screen uses every kind of animated part
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const ease = (n: number) => n * n * (3 - 2 * n);

export function Journey({ lang }: { lang: Lang }) {
  const root = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(-1);
  const copy = ui[lang];
  const stops = [...chapters.map((c) => ({ id: c.id as string, time: c[lang].time, name: c[lang].dept })), { id: 'all', time: copy.dashTime, name: lang === 'ar' ? 'الصورة الكاملة' : 'The full picture' }];

  useGSAP(() => {
    const el = root.current!, html = document.documentElement;
    const sections = gsap.utils.toArray<HTMLElement>('[data-stop]', el);
    const canvas = el.querySelector('canvas')!;
    const boxes = gsap.utils.toArray<HTMLElement>('.detect', el);
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

    sections.forEach((s, i) => ScrollTrigger.create({ trigger: s, start: 'top 55%', end: () => `+=${s.offsetHeight - (calm ? 0 : innerHeight * (i === sections.length - 1 ? 0.9 : 1))}`, onToggle: (st) => setActive((p) => (st.isActive ? i : p === i ? -1 : p)) }));

    if (!calm) {
      gsap.to('.hero-copy', { y: -80, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '70% top', scrub: true } });
      // Chapters overlap by one screen. The words of one fade out in place, the camera flies, the next fade in.
      const last = el.querySelector<HTMLElement>('#all')!;
      gsap.from(last.querySelector('.wrap'), { opacity: 0, ease: 'none', scrollTrigger: { trigger: last, start: 'top 30%', end: 'top top', scrub: true } });
      gsap.to(last, { opacity: 0, ease: 'none', scrollTrigger: { trigger: last, start: 'bottom 120%', end: 'bottom 80%', scrub: true } });
      chapters.forEach(({ id }) => {
        const s = el.querySelector<HTMLElement>(`#${id}`)!;
        const q = (sel: string) => gsap.utils.toArray<HTMLElement>(s.querySelectorAll(sel));
        const tl = gsap.timeline({ defaults: { ease: 'power2.out' }, scrollTrigger: { trigger: s, start: 'top top', end: () => `+=${s.offsetHeight - 2 * innerHeight}`, scrub: 0.5 } });
        gsap.from(q('.say'), { autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: s, start: 'top 30%', end: 'top top', scrub: true } });
        gsap.to(q('.stage > .wrap'), { autoAlpha: 0, y: -40, ease: 'power1.in', scrollTrigger: { trigger: s, start: () => `top+=${s.offsetHeight - 2 * innerHeight} top`, end: () => `+=${innerHeight * 0.4}`, scrub: true } });
        tl.from(q('.after'), { autoAlpha: 0, y: 18, duration: 1.2 }, 1.2)
          .from(q('.panel3'), { autoAlpha: 0, y: 48, duration: 1.6 }, 1.4)
          .from(q('.a-row'), { autoAlpha: 0, y: 10, stagger: 0.5, duration: 0.7 }, 2.6)
          .from(q('mark'), { backgroundSize: '0% 100%', stagger: 0.5, duration: 0.5 }, 2.4)
          .from(q('.a-grow'), { scaleX: 0, duration: 1.8 }, 2.8)
          .from(q('.a-late'), { autoAlpha: 0, y: 12, duration: 0.8 }, 6.4);
        q('[data-count]').forEach((n) => {
          const v = { n: Number(n.dataset.from) };
          tl.to(v, { n: Number(n.dataset.count), duration: 3, ease: 'power1.inOut', onUpdate: () => { n.textContent = fmt(lang, v.n); } }, 2.4);
        });
        tl.set({}, {}, 10);
      });
    }

    let world: World | undefined, dead = false, cam = 0, last = -1, dirty = true, prev = performance.now(), wide = 0, lean = 0, aim = 0, drew = 0, rested = 0, tall = 0, sharp = false;
    const acts = Array.from({ length: sections.length + 1 }, () => 0);
    const size = () => { if (!world) return; const w = innerWidth; const t = canvas.clientHeight; if (w === wide && t === tall) return; wide = w; tall = t; world.resize(w, t); dirty = true; };
    // The camera leans a little towards the mouse.
    const point = (e: PointerEvent) => { if (e.pointerType === 'mouse') aim = (e.clientX / innerWidth - 0.5) * -0.05; };
    const tick = () => {
      if (!world) return;
      const h = innerHeight, end = el.getBoundingClientRect().bottom, now = performance.now(), dt = Math.min(0.1, (now - prev) / 1000);
      prev = now;
      const gone = end < 70;
      html.classList.toggle('past', gone);
      if (gone) html.classList.remove('night');
      if (end < 0 || document.hidden) return;
      let goal = 0;
      if (!calm) sections.forEach((s, i) => {
        const r = s.getBoundingClientRect();
        goal += ease(clamp(1 - r.top / h));
        const a = clamp(-r.top / Math.max(1, r.height - (i === sections.length - 1 ? 1 : 2) * h)), d = a - acts[i + 1];
        if (Math.abs(d) > 0.0004) { acts[i + 1] += d * (1 - Math.exp(-dt * 7)); dirty = true; }
      });
      cam += (goal - cam) * (1 - Math.exp(-dt * 4.2));
      if (Math.abs(goal - cam) < 0.0005) cam = goal;
      if (!calm && Math.abs(aim - lean) > 0.0002) { lean += (aim - lean) * (1 - Math.exp(-dt * 2.5)); dirty = true; }
      const moved = dirty || cam !== last;
      // At rest only the clouds drift, at half speed. With nothing to move, nothing is drawn.
      if (moved) { rested = now; sharp = false; }
      // A quarter of a second after the last movement the picture is drawn once more, as sharp as the screen allows.
      const refine = !moved && !sharp && now - rested > 250;
      if (refine) sharp = true;
      if (!moved && !refine && (calm || !world.drifts(cam) || now - drew < 30)) return;
      drew = now;
      const out = world.render({ cam, acts }, now, moved, lean, refine);
      html.style.setProperty('--ground', out.sky);
      // One fixed veil behind the words: at the top for the opening and the finale, at the side for the chapters.
      const veil = ease(clamp((cam - 0.4) / 0.6)) * (1 - ease(clamp((cam - sections.length + 0.8) / 0.8)));
      el.style.setProperty('--veil', veil.toFixed(3));
      html.classList.toggle('night', out.night && !gone);
      out.marks.forEach((m, i) => { const b = boxes[i]; b.classList.toggle('on', m.on); if (m.on) { b.style.transform = `translate(${m.x}px,${m.y}px)`; b.style.width = `${m.w}px`; b.style.height = `${m.h}px`; } });
      last = cam; dirty = false;
    };

    // The model loads after the text, and the page still works if WebGL is missing.
    void import('./world').then(async ({ createWorld }) => {
      if (dead) return;
      try { world = await createWorld(canvas); } catch { el.classList.add('flat'); return; }
      if (dead) { world.dispose(); return; }
      size(); await world.warm(() => !dead);
      if (dead) return;
      tick();
      canvas.classList.add('ready');
      if (location.search.includes('stats')) Object.assign(window, { world });
      gsap.ticker.add(tick);
      addEventListener('resize', size);
      if (!calm) addEventListener('pointermove', point, { passive: true });
    });
    void document.fonts.ready.then(() => { if (!dead) ScrollTrigger.refresh(); });
    return () => { dead = true; gsap.ticker.remove(tick); removeEventListener('resize', size); removeEventListener('pointermove', point); world?.dispose(); html.classList.remove('night', 'past'); };
  }, { scope: root });

  return (
    <div ref={root} className="journey">
      <div className="view" aria-hidden="true">
        <canvas />
        <div className="detect good"><span>{lang === 'ar' ? 'تصريح ١٠٤٧، مطابقة' : 'Permit 1047, matches'}</span></div>
        <div className="detect bad"><span>{lang === 'ar' ? 'لا يوجد تصريح' : 'No permit'}</span></div>
      </div>

      <section className="hero"><div className="wrap hero-copy">
        <h1>{copy.heroTitle}</h1><p>{copy.heroBody}</p><a className="btn" href="#crm">{copy.heroCue}</a>
      </div></section>

      {chapters.map(({ id, [lang]: c }) => {
        const Scene = scenes[id];
        return (
          <section key={id} id={id} data-stop className="chapter" aria-labelledby={`${id}-t`}>
            <div className="stage"><div className="wrap">
              <div className="say">
                <p className="time"><b>{c.time}</b><span>{c.dept}</span></p>
                <h2 id={`${id}-t`}>{c.title}</h2>
                <dl><div className="before"><dt>{copy.before}</dt><dd>{c.before}</dd></div><div className="after"><dt>{copy.after}</dt><dd>{c.after}</dd></div></dl>
              </div>
              <figure className="panel3"><div className="card3"><Scene lang={lang} /><figcaption>{copy.sample}</figcaption></div></figure>
            </div></div>
          </section>
        );
      })}

      <section id="all" data-stop className="finale" aria-labelledby="all-t"><div className="wrap">
        <p className="time"><b>{copy.dashTime}</b></p>
        <h2 id="all-t">{copy.dashTitle}</h2>
        <Dashboard lang={lang} />
        <p className="cap">{copy.sample}</p>
      </div></section>

      <nav className={`rail ${active >= 0 ? 'show' : ''}`} aria-label={copy.rail} inert={active < 0}>
        <ol className="wrap">{stops.map((s, i) => <li key={s.id} className={i < active ? 'past' : i === active ? 'now' : ''}><a href={`#${s.id}`} aria-label={`${s.time} ${s.name}`} aria-current={i === active ? 'step' : undefined}><i />{s.time}</a></li>)}</ol>
      </nav>
    </div>
  );
}

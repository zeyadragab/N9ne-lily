import type { ReactNode } from 'react';
import '@fontsource-variable/alexandria/wght.css';
import '@/app/globals.css';
import type { Lang } from '@/content/site';

// Runs before paint so the paper overlays never flash for people who prefer less motion.
const motionFlag = `if(!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('motion')`;

export function Shell({ lang, children }: { lang: Lang; children: ReactNode }) {
  return (
    <html lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionFlag }} />
      </head>
      <body>{children}</body>
    </html>
  );
}

# N9ne website

Next.js static site, Arabic at `/`, English at `/en/`. Plan and open items: [plan.md](plan.md).

- Present without internet: double-click `Start presentation.cmd` (needs Node, and `npm install` once)
- Edit live: `npm run dev`, then http://localhost:4900
- After changes: `npm run typecheck`, `npm run lint`, `npm run build`

| What | File |
|---|---|
| WhatsApp number, social links (`socials`), all page text, chapters | `src/content/site.ts` |
| Owner dashboard: data, screens, styles | `src/content/dashboard.ts`, `src/components/Dashboard.tsx`, `src/components/dashboard.css` |
| Projects, their branch and website link (`url`) | `src/content/projects.ts`, images in `public/work` |
| Work section as a git tree | `src/components/WorkTree.tsx`, `src/components/worktree.css` |
| 3D model, camera and light for each hour | `src/components/world.ts` |
| Houses, trucks with plants and workers, gate with cameras, showroom and tunnels | `src/components/houses.ts`, `src/components/life.ts`, `src/components/yard.ts` |
| Procedural textures and cloud noise | `src/components/surfaces.ts` |
| Clouds, motion blur, glow, colour grade | `src/components/lens.ts` |
| Story of making a system: branch tree, notes, invoice, dashboard (text in `site.ts`, `flow`) | `src/components/Build.tsx` |
| List of systems with pictures (text and cards in `site.ts`, `systems`; photos in `public/systems`, sources in `assets/systems-photos.md`, older 3D pictures in `assets/systems-3d`) | `src/components/Systems.tsx`, `systems.css` |
| Screens inside the story | `src/components/Scenes.tsx` |
| Scroll motion | `src/components/Journey.tsx` |
| Colours and layout | `src/app/globals.css` |

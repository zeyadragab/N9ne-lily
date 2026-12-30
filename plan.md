# N9ne website: implementation plan (v2)

Approved in chat on 30 December 2026. Source of truth for scope.

## Goal
Presented in person to the owner of a landscape contractor that works for major developers on many sites. They should think "I want this for my company" and message N9ne on WhatsApp. The company is never named on the site.

v2 (same day): the founder asked for a more professional story and look, and named the company, so the story now follows its real work: contracts, nursery, gate, supply, site crews, finance, irrigation and maintenance.

## Decisions
| Topic | Decision |
|---|---|
| Brand | N9ne, studio with a founder. Text logo made for v1 |
| Languages | Arabic opens first (`/`), English at `/en`, switch button in the header |
| Look | One 3D architectural model of the company behind the page, set in a green estate: lawns, a park with a lake, planted roadsides and a clear sky, from morning light to night |
| Motion | GSAP ScrollTrigger. Chapters overlap by one screen: words fade out, the camera flies, the next words fade in, over one fixed background. Reduced motion shows final states |
| Rendering | Procedural PBR surfaces and grass, image-based light, fitted soft shadows, ray-marched clouds, camera motion blur, colour grade per hour. Houses have cut-out windows with rooms behind the glass, slabs, timber screens, roof equipment, pergolas and pools (`houses.ts`). Trucks, palms, trees, hedges and workers are modelled leaf by leaf and part by part, and the truck wheels turn (`life.ts`). When the page rests, the view is redrawn at up to 3840 pixels wide. Quality while moving is chosen by a short speed test at load and steps down if frames are slow |
| Interaction | Watch first; light taps only (dashboard departments). No working demos |
| Stack | Next.js (static export), React, TypeScript, Tailwind 4, GSAP, three.js (added in v2 for the model). Fonts bundled, no external calls |
| Hosting | Vercel later. Also runs from the laptop with no internet |
| Out of scope | Login, database, admin panel, prices, real camera AI |

## Journey: one working day
1. Opening in the morning: the whole company as a model
2. 7:00 Clients and contracts: bill of quantities to contract
3. 7:30 Nursery and stores: 5,000 m² reserved
4. 9:15 AI cameras: trucks counted, permits matched, suspected theft sent to a person to review
5. 10:30 Supply and transport: four trucks received on site
6. 11:30 Crews and sites: attendance and moves between sites
7. 1:00 Finance: progress claims, petty cash, profit per project
8. 4:00 Irrigation and maintenance: visit plan after handover
9. 5:30 AI automation: site message becomes a daily report draft
10. 7:00 Night: the owner's dashboard
11. The story of making a system: one release note goes from paper to a running system in six steps. Then the list of all systems with one real situation each (online store, portfolio and mobile app are here), then our work, then WhatsApp

## Work shown
| Project | Shown as | Image source | Note |
|---|---|---|---|
| NewGiza | Security reports and gate permits | Repo sample reports | Sample names only |
| G Developments | HR platform | Clickable prototype, synthetic data | Prototype screens |
| Playa Ras El Hekma | Sales website | Local copy of the site | No prices shown; site is marked as draft |
| Seashell Ras El Hekma | Sales website | Local build | No prices shown |
| NewGiza website | Community website | Online version | Links to the site |
| G Developments website | Company website | Online version | No prices shown; links to the site |
| PhoneStore | Store system and online store | Storefront capture | Admin shots carry an email and test rows, not used |
| Gym System | Admin and member app | Demo mode | Sample data |
| AI Candidate | AI recruitment | New job screen | No candidate data shown |

## Honesty rules
- Cameras, supply chain and landscaping screens are labelled as concepts N9ne builds, not past work.
- Camera wording is "flags suspicious movement for review", never "knows who stole". No face recognition.
- No claims about active customers, results or numbers that were not supplied.

## Steps
1. Project setup, tokens, fonts, layout, language routes
2. Content file in both languages
3. Chapter engine and animated screens
4. Dashboard, work section, project pages, contact
5. Checks: types, build, both languages, desktop and phone, reduced motion, offline, console errors

## Needed from the founder
- Founder name as it should appear
- Written OK to show the NewGiza and G Developments work, names and images
- Domain and a trademark check on "N9ne"
- Native review of the Arabic

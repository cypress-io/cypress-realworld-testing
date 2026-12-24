# AGENTS.md

learn.cypress.io: a Next.js 12 site (pages router, SSG). Before committing, run `yarn types`, `yarn lint`, and `yarn test:unit`; e2e specs in `cypress/e2e` run against `yarn build && yarn start`.

## Code comments

- Prefer no comment when the code is self-explanatory.
- When one is needed, explain the _why_ the code can't say, and say it once per file.
- Describe the code as it is now: no change history, and no "matches the old component". State the reason itself instead.
- Leave out benchmark numbers. Put them, and any history, in the commit message or pull request.
- These rules don't apply to code examples in documentation, which are written for the reader.

## Hosting

learn.cypress.io is a static export on Cloudflare Pages. The README's "Deploying" section has the build settings and environment variables.

- **No server:** Cloudflare runs `yarn build && yarn export` and serves `out/`. API routes, `getServerSideProps`, ISR, middleware, and Next's image optimization don't work. `next/image` uses a passthrough loader, so only local `/images/...` sources work.
- **Redirects and headers:** `next export` ignores `redirects()` in `next.config.js`, so every redirect also goes in `public/_redirects`. `tests/redirects.spec.ts` fails if the two lists differ. Response headers go in `public/_headers`.
- **e2e isn't proof:** `yarn start` is a Next server, so it applies `redirects()` and serves pages differently from the static host. For routing or config changes, also run `yarn build && yarn export` and check the Cloudflare preview deploy linked from the PR's **Cloudflare Pages** check.
- **Yarn 1:** `packageManager` pins `yarn@1.22.22`. Don't upgrade Yarn or regenerate `yarn.lock` with another package manager: Yarn 4 rewrites the v1 lockfile, which fails the Cloudflare install.
- **Environment variables:** read at build time, from the Cloudflare Pages project's settings. A new one has to be added there under exactly the name the code reads, then deployed.
- **Build leftovers:** `yarn build` rewrites `public/sitemap.xml` and `public/robots.txt`, adds `public/sitemap-0.xml`, and reformats `tsconfig.json`. Don't commit those changes.
- **Search:** `components/Search.tsx` takes a `placement` (`desktop` or `mobile`) and mounts only while its header is on screen. Both headers stay in the DOM, and two mounted DocSearch instances would both open on Ctrl/⌘+K and `/`.

## FullStory

learn.cypress.io records into the same FullStory org as docs.cypress.io, www.cypress.io, and Cypress Cloud. Follow their conventions (`cypress-documentation/src/utils/fullstory.ts`, `cypress.io/.agents/architecture/fullstory.md`) so one funnel works across all of them.

- **Loading:** `pages/_document.js` renders the snippet and consent gate from `utils/fullstorySnippet.ts`, only in production builds with `FULLSTORY_ORG_ID` set. The value is read at build time, so set it where `next build` runs. Without it, nothing loads.
- **Consent:** Osano (`osano.js`) must stay the **first** script in `_document.js`'s `<Head>`, synchronous, on every page. Capture starts only after Analytics consent and stops if it's withdrawn. `window.FS` exists before consent, so check `isFullStoryCapturing()` (set by the gate) before doing anything that only serves FullStory, such as loading a third-party script or holding a navigation. Don't move Osano into a page's `next/head`, and don't make it `async` or `defer`.
- **Events:** call `trackFullStoryEvent()` from `utils/fullstory.ts`, never `window.FS` directly. Add each event to the typed `FullStoryEvents` registry first. Use `trackFullStoryEventBeforeNavigating()` when the next thing that happens is a full page load.
  - Names are Title Case "Object Action" in the past tense (`Lesson Completed`). Never rename one: FullStory keys funnels on the exact name.
  - Properties are camelCase ids, counts, booleans, and fixed labels. No free text or PII, and no query strings (use `currentPagePath()`).
  - Fire on the confirmed outcome (a resolved clipboard write, saved progress), not on the click that started it. `Lesson Completed` and `Course Completed` fire from `machines/progressService.ts` when a lesson newly becomes complete, never from a button, and never from the progress restored on page load.
- **Page properties:** `_app.tsx` sends `pageName`, `pageType: "learn"`, `product: "app"`, `section`, and `courseSlug` for lessons. A new route lands in `other` until it gets a row in `ROUTES` in `utils/fullstory.ts`.
- **Click labels:** spread `fsLabel(name, properties?)` from `utils/fullstory.ts` onto anything clickable worth naming. Names follow "Surface - Sub-scope - Action" with a `Learn` surface prefix (`Learn Header - Logo`, `Learn Home - Course Card`). Keep names to a fixed set and put ids in `properties` (`{ "course-slug": slug }`), not in the name. Shared names like `Cookie Consent - …` stay as they are. `styles/global.css` turns off pointer events inside labeled links and buttons, so clicks on nested `<span>`/`<svg>` count for the label.
- **Content links:** MDX `a` renders `components/Markdown/ContentLink.tsx`, which labels links toward docs.cypress.io, on.cypress.io, and www.cypress.io. `apiLink` adds `api-name`.
- **Video:** `components/YouTube` renders the plain YouTube embed. Once FullStory is capturing, it reloads the embed with `enablejsapi=1` and an explicit `origin`, and uses YouTube's IFrame Player API to send `Video Started`, `Video Progressed` (25/50/75), and `Video Completed`, once each per page view. Keep `enablejsapi` out of the default embed: with it the player posts messages to the page, and only FullStory needs them.
- **Privacy:** the org records in Full capture mode. Put `fs-exclude` on any element showing free text or PII, and `fs-mask` on inputs whose interactions should stay but whose values shouldn't (the DocSearch input is masked by `maskSearchInput()`).
- **Tests:** `tests/fullstory.spec.ts` covers page properties and the consent gate, and `cypress/e2e/fullstory.cy.ts` checks each event against a stubbed `window.FS`. `cypress/support/e2e.ts` stubs the Osano and FullStory hosts with `cy.intercept` so test runs show no cookie banner and create no real FullStory sessions. GA4 isn't stubbed, as before FullStory. Update both when you add an event or a route.

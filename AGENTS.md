# AGENTS.md

learn.cypress.io: a Next.js 12 site (pages router, SSG). Before committing, run `yarn types`, `yarn lint`, and `yarn test:unit`; e2e specs in `cypress/e2e` run against `yarn build && yarn start`.

## Code comments

- Prefer no comment when the code is self-explanatory.
- When one is needed, explain the _why_ the code can't say, and say it once per file.
- Describe the code as it is now: no change history, and no "matches the old component". State the reason itself instead.
- Leave out benchmark numbers. Put them, and any history, in the commit message or pull request.
- These rules don't apply to code examples in documentation, which are written for the reader.

## Lessons

- **Where things live:** course lessons are `content/courses/<course>/<slug>.mdx`, listed in order in `data/courses.json`. Real World Examples are `content/real-world-examples/<section>/<slug>.mdx`, listed in `data/real-world-examples.json`. Every `.mdx` file needs an entry (`title`, `slug`, `description`) or the build fails. Leave the other entries alone: several people edit these files.
- **Page layout:** no frontmatter. Start with `# Title`; the `##` headings become the table of contents.
- **Lesson parts:**
  - `<apiLink apiName="get" displayName="cy.get()" />` links to `on.cypress.io/<apiName>`. Use on.cypress.io links for other docs pages too.
  - `<YouTube id="..." title="..." />` and `<Disclosure text="...">` (`text` defaults to "Practice Answer") work in courses only. Real World Examples pages don't register them, so the video or the toggle silently goes missing.
  - `:::tip` and `:::info`, closed with `:::`.
  - Images go in `public/images/<course>/<slug>/`, referenced as `/images/...`, with alt text that says what the screenshot shows.
- **Quizzes:** give every new course lesson one entry in `challenges`: `challengeType: "multiple-choice"`, `question`, `answers`, and `correctAnswerIndex` (counts from 0). `machines/progressMachine.ts` accepts no other type: the quiz still shows, but the right answer never completes the lesson. Only the first challenge is used, and Real World Examples don't show quizzes.
- **Never rename a slug or move a lesson to another course.** Learners' progress is saved in their browser as `<course>/<slug>` (`real-world-examples/<slug>` for examples), so they'd lose it. Example slugs must also be unique across sections.
- **Sources of truth, in order:** what happens when you run it on the latest Cypress (compare `npx cypress --version` with `npm view cypress version`), then the docs (`cypress-io/cypress-documentation`, indexed at https://docs.cypress.io/llms.txt), then the `cypress-io/cypress` source. Run every code sample you add or change. If the sources disagree, say so.

## Writing lessons

Adapted from the writing rules in [cypress-documentation](https://github.com/cypress-io/cypress-documentation/blob/main/AGENTS_REFERENCE.md#writing-style). The docs are a reference people search; a lesson is a walkthrough a beginner follows from top to bottom. Where the two differ, follow this file. Apply these rules to the text you write or change, and leave the rest of a lesson alone unless asked.

### Walkthrough structure

- **Open with the value:** say why the topic matters and what the reader will have working by the end, before any setup.
- **Assume only what came before.** Explain a term, command, or tool the first time it appears, or link to the lesson that does. In "Testing Your First Application", `cy.getByData()` doesn't exist until the lesson that creates it.
- **One action per step, in the order the reader does it.** Say where it happens (which file, which terminal, which screen), introduce each code sample with a sentence, then explain what it did.
- **Build code up in small changes.** Show enough surrounding code to place the change, and show the whole file once a section is finished. Name the file in the text or in a first-line comment (`// cypress.config.ts`), since code blocks here don't support the docs' `title="..."`.
- **Give a checkpoint after each step that runs something:** what the reader should see, such as a passing test, a Command Log entry, or terminal output.
- **Teach with failures on purpose.** Tell the reader the failure is expected, quote the error as Cypress prints it, explain the cause, then fix it. Never leave them on a failing test.
- **Let the reader practice** when the lesson teaches something they can repeat: a `## Practice` task that uses only what they've learned, with the answer in a `<Disclosure>` (courses only).
- **Finish with `## Wrap up`:** recap what the reader did and point to the next lesson.

### Voice and wording

- **Friendly and plain.** Talk to the reader as "you", and use "we" when working through something together (the docs avoid this "we"; lessons don't). For example:
  - "You do **not** need any prior experience with Cypress. We will teach you everything you need to know."
  - "Let's take a look at an example of what this looks like in practice."
- **Don't minimize.** Leave out "simply", "just", "easy", and "obviously" in instructions: they tell a stuck beginner the problem is them. "Not just" and "just before" are fine.
- **Present tense and active voice** for what Cypress does: "Cypress retries the assertion", not "the assertion will be retried". Future tense is fine for what's coming up in the course.
- **Say what something does**, not what it "allows you to" or "lets you" do.
- **Make it clear what "it" and "this" refer to.** Repeat the noun when the pronoun points back to an earlier sentence.
- **Cut filler and formal words:** "please", "note that", "in order to", "utilize", "leverage". Go easy on em dashes.
- **Don't oversell.** Show that something is fast or useful with an example. Tests are "flake-resistant", never "flake-free".
- **Describe Cypress as it is today**, without the version that added a feature. Name a version only when the reader has to act on it, such as the Node.js version to install.
- **Spelling:** US English and the Oxford comma, but double the `l` in "cancelled", "cancelling", and "cancellation". Write "accessibility", not "a11y", and "VS Code", not "VSCode". Quoted UI text and code keep their own spelling.

### Formatting

- **Headings:** sentence case, specific enough to make sense in the table of contents. Start a task with a verb ("Install Cypress"). `## Practice` and `## Wrap up` keep their fixed names. Renaming a published heading breaks links to its anchor, so do it only when it's worth that, and update links to it in this repo.
- **UI labels:** **bold** the real buttons, tabs, and menus the reader clicks ("Click **Create new spec**"). Some older lessons use quotation marks: match the lesson when making a small edit.
- **Callouts:** `:::info` for background, `:::tip` for optional advice, `:::caution` for something that can trip the reader up. Keep them short and few. A step the reader must take belongs in the main text.
- **Images:** alt text says what the reader should notice, in about one sentence. Don't use a filename or start with "screenshot of". The step still has to make sense without the image.
- **Links:** the text names the destination, never "here", "this link", or "learn more". Link to other lessons as `/<course>/<slug>`, and to related lessons and docs instead of repeating them.
- **Lists:** number steps that happen in order. End bullets with a period when they are full sentences, and don't mix styles in one list.

### Code samples

- **Run the walkthrough, not only its snippets.** Follow the steps in order in the app the lesson uses, starting from where the previous lesson ends, and check that every checkpoint and error matches the text. Report anything you couldn't run, and why.
- **Tag every code block** with a language, and use the language the rest of the lesson uses.
- **Test the way a user drives the app.** Use Cypress actions such as `.click()` and `.type()`, and select elements by `data-test`. When a lesson shows a weaker approach first, say so and replace it.
- **Wait for the app, not the clock.** Use an assertion that retries or `cy.wait("@alias")`, never `cy.wait(2000)`, unless the lesson is explaining why not to.
- **Visit only sites Cypress controls:** the lesson's own app on `localhost`, `example.cypress.io`, or another `cypress.io` host. Never `example.com` or a third-party site.

## Writing for people and agents

AI agents and search engines read the same lessons people do. Write for people first, and don't add anything only a bot would see.

- **Answer early:** start each lesson and each section with one or two sentences that answer its heading. Then explain.
- **Sections stand alone:** a reader may land on one section and nothing else. Name the thing ("`cy.session()`"), not "this" or "as we saw above".
- **Headings:** say what the section answers ("How to wait for a network request"), keep the levels in order, and use one `#` per page. Use a question only when people really ask it.
- **Facts in text:** write out every step and error message. Don't leave one only in a video or a screenshot.
- **Code:** complete and labeled with its language, and its file name in a comment on the first line (in the sentence before it for JSON, which can't have comments). Don't write the Cypress version you ran it with in the lesson, where it goes out of date. Put it in the commit message or pull request.
- **Be specific:** link to the source, usually the docs, and leave out promotional wording.
- **One page per topic:** docs.cypress.io is the reference, and lessons teach. Link to a topic that already has a page instead of explaining it again.
- **Real dates only:** never add a "last updated" date that isn't true.
- **Leave out** repeated keywords, hidden text, and FAQ sections nobody asked for.
- **Descriptions:** `description` in `data/*.json` is the search snippet, the social card, and the lesson's line in `llms.txt`. Write one useful sentence that says more than the title. No two pages can share a title or description.

### What the build makes from a lesson

- `yarn build` runs `yarn generate-markdown`, which writes a `.md` copy of every page and `/llms.txt` to `public/`. They're generated and ignored by git, so change the lesson instead.
- A new MDX component needs a plain Markdown version in `utils/lessonMarkdown.ts`. `tests/lessonMarkdown.spec.ts` fails if a tag is left over.
- `public/_headers` sends `noindex` with the `.md` copies, so search results link to the page. Agents can still fetch them. Don't block them in `robots.txt`.
- `components/PageMeta.tsx` sets each page's title, description, canonical link, and social tags. Use it on every new page, and add the page to `utils/sitePages.ts`.
- `utils/structuredData.ts` builds the JSON-LD. Only include what the page shows. Render it with `components/JsonLd.tsx` in the page body, never in `next/head`, which would put it ahead of Osano.
- Every video needs an entry in `data/videos.json` with a `title`, a `description`, and a `duration` (`PT4M38S` is 4:38). `uploadDate` is the day it was published (`2022-07-21`). Leave it out if you don't know it, and the video is left out of the JSON-LD.
- `public/robots.txt` is written by hand. Its `Content-Signal` line says AI companies can train on, search, and answer from the lessons, the same as docs.cypress.io. Don't change that line or name a crawler without asking. That's a policy decision.

## Verify with Cypress

Check your work in a live Cypress session with `npx cypress tap`. Prefer `--json`.

1. Run `yarn build`, then `yarn start` in the background, and wait for http://localhost:3000 (the `baseUrl`) to respond. `yarn start` serves the last build, so stop it, rebuild, and restart it after every change to the site or a lesson.
2. Run `npx cypress tap status --json`. If it says `not connected`, start a session in the background: `nohup npx cypress open --headless --e2e --browser chrome > /tmp/cypress-open.log 2>&1 &`. Poll `status` until `browserAttached` is `true`, and stop if `status` is `error`. If the error is that Chrome wasn't found, kill that `pid` and start again with the path to a Chromium-based browser (`--browser /opt/pw-browsers/chromium` in Claude Code on the web).
3. Run the spec that covers your change: `npx cypress tap run cypress/e2e/lesson-page.cy.ts --wait --json`. It blocks until the spec finishes. `npx cypress tap specs` lists the others.
4. Trust only `"status": "passed"` with `results.passed` above 0. If it exits 1 without a result, report the reason it printed instead of retrying.
5. If it failed, run `npx cypress tap reporter` for the test ids, then `npx cypress tap reporter --test-id <id>` for the Command Log and error. To see the page at one command, run `npx cypress tap pin --test-id <id> --command-id <id>`, read it with `dom`, `aria`, or `inspect --selector <css>`, then run `npx cypress tap pin --clear`. Fix it and go back to step 3.
6. No spec opens a new lesson: `all-pages.cy.ts` reads the live site's sitemap. Check yours with a temporary spec in `cypress/e2e` that visits it and asserts on the heading and quiz, then delete the spec.
7. When you're done, kill the session's `pid` and the server, but only if you started them, and undo the build leftovers listed under Hosting. Delete `tsconfig.tsbuildinfo` too: `yarn types` creates it if it runs after a build.

## Hosting

learn.cypress.io is a static export on Cloudflare Pages. The README's "Deploying" section has the build settings and environment variables.

- **No server:** Cloudflare runs `yarn build && yarn export` and serves `out/`. API routes, `getServerSideProps`, ISR, middleware, and Next's image optimization don't work. `next/image` uses a passthrough loader, so only local `/images/...` sources work.
- **Redirects and headers:** `next export` ignores `redirects()` in `next.config.js`, so every redirect also goes in `public/_redirects`. `tests/redirects.spec.ts` fails if the two lists differ. Response headers go in `public/_headers`.
- **e2e isn't proof:** `yarn start` is a Next server, so it applies `redirects()` and serves pages differently from the static host. For routing or config changes, also run `yarn build && yarn export` and check the Cloudflare preview deploy linked from the PR's **Cloudflare Pages** check.
- **Yarn 1:** `packageManager` pins `yarn@1.22.22`. Don't upgrade Yarn or regenerate `yarn.lock` with another package manager: Yarn 4 rewrites the v1 lockfile, which fails the Cloudflare install.
- **Environment variables:** read at build time, from the Cloudflare Pages project's settings. A new one has to be added there under exactly the name the code reads, then deployed.
- **Build leftovers:** `yarn build` rewrites `public/sitemap.xml`, adds `public/sitemap-0.xml`, and reformats `tsconfig.json`. Don't commit those changes.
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

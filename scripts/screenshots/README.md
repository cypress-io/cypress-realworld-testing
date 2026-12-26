# Capturing Cypress App screenshots

Screenshots of the Cypress App go stale as its UI changes. Recapture them from a real run with the scripts here. They're adapted from [cypress-documentation's](https://github.com/cypress-io/cypress-documentation/tree/main/scripts/screenshots), which also cover capturing with `cy.screenshot()`. Cypress Cloud is out of scope, because it needs a signed-in account.

## Principles

- **Run the lesson's code sample word for word** on the latest Cypress. If the lesson doesn't show the test, add it. Never edit or mock up an image.
- **Recapturing:** overwrite the existing file, so its path doesn't change. **Adding:** use `public/images/<course>/<slug>/<what-it-shows>.png`.
- **Check the image against the lesson.** Everything the text and the alt text mention has to be in it. Update the alt text if it no longer fits.
- **Add an image only when it shows what text can't**, and keep the facts in the text too.

## Pick a script

| Capturing                                              | Command                                            |
| ------------------------------------------------------ | -------------------------------------------------- |
| The browser window after a test runs                   | `window.mjs`                                       |
| The browser window with a step pinned                  | `window.mjs --command <row>`                       |
| The same, on the step's before or after snapshot       | `window.mjs --command <row> --snapshot before`     |
| The browser window with a step's console output        | `devtools.mjs --command <row>`                     |
| The browser window with an element inspected           | `devtools.mjs --inspect <selector>`                |
| Only the DevTools panel, on the Console tab            | `devtools.mjs --panel-height <px>`                 |
| Command Log rows, or a whole test                      | `crop.mjs --rows <selector>`                       |
| The Specs page, or “Create your first spec”            | `specs.mjs`                                        |
| The dialog that asks for a new spec's path             | `specs.mjs --dialog path --spec <path>`            |
| The dialog after the spec is created                   | `specs.mjs --dialog created --spec <path>`         |
| The launch window: testing type, config files, browser | [`launch.mjs --screen <name>`](#the-launch-window) |
| A page of an app, with no Cypress in it                | [Playwright](#pages-without-cypress)               |

A Command Log row is `.command-name-<command>`, such as `.command-name-eq`. A whole test is `.test`. If a test has several rows for the same command, add `--nth 2` to `--command` to pin the second. `--command` opens every test in the spec and counts rows across all of them, so add `.only` to the test you want if the image should show just that one.

## Window size and scale

Use the same size for every image in a lesson, so the text in them is the same size too. Everything is captured at 2x.

| Capturing                            | `--window-size`   | Xvfb screen    |
| ------------------------------------ | ----------------- | -------------- |
| `window.mjs`, `specs.mjs`            | `1201,801`        | `2400x1600x24` |
| `devtools.mjs`                       | `1501,951`        | `3000x1900x24` |
| `launch.mjs`                         | Always 1200×800   | `2400x1600x24` |
| [Playwright](#pages-without-cypress) | 1200×800 viewport | None           |

The browser window is 1 px bigger than half the screen, because Chrome draws a dark line along its right and bottom edges.

## Capture

You need the Node version in `.nvmrc` (`puppeteer-core` doesn't install on Node older than 22.12), Xvfb, ImageMagick (`import`), `lsof`, and a Chromium-based browser. Work in a scratch project outside this repo. For a lesson that tests the course app or the Real World App, use [that app](#the-course-app-and-the-real-world-app) as the project instead.

1. Create the scratch project. Its folder name shows in the browser tab.

   ```shell
   REPO=$PWD # the root of this repo, after `yarn install`
   SCRATCH=$(mktemp -d)
   mkdir -p "$SCRATCH/todo-app/cypress/e2e" && cd "$SCRATCH/todo-app"
   ln -s "$REPO/node_modules" node_modules
   echo '{ "compilerOptions": { "types": ["cypress"] } }' > tsconfig.json
   ```

2. Copy the lesson's sample into `cypress/e2e`, and add this config. The flags give 2x output, dock DevTools, and let the scripts connect. Without DevTools, leave out `--auto-open-devtools-for-tabs` and use the [smaller size](#window-size-and-scale).

   ```js
   // cypress.config.js
   const { defineConfig } = require("cypress")

   module.exports = defineConfig({
     e2e: {
       supportFile: false,
       viewportWidth: 700,
       viewportHeight: 520,
       setupNodeEvents(on) {
         on("before:browser:launch", (browser, launchOptions) => {
           // Drops the "controlled by automated test software" bar
           launchOptions.args = launchOptions.args.filter(
             (arg) => arg !== "--enable-automation"
           )
           launchOptions.args.push(
             "--force-device-scale-factor=2",
             "--remote-allow-origins=*",
             "--auto-open-devtools-for-tabs",
             "--window-position=0,0",
             "--window-size=1501,951"
           )
           return launchOptions
         })
       },
     },
   })
   ```

3. Start the Cypress App on an Xvfb screen of the [matching size](#window-size-and-scale), so the window fills it. `--browser` also takes `chrome`.

   ```shell
   export DISPLAY=:78
   Xvfb $DISPLAY -screen 0 3000x1900x24 > /dev/null 2>&1 &
   XVFB_PID=$!
   npx cypress open --e2e --browser /opt/pw-browsers/chromium > open.log 2>&1 &
   timeout 90 bash -c 'until npx cypress tap status --json | grep -q "browserAttached\": true"; do sleep 1; done'
   PORT=$(pgrep -a chrome | grep -o 'remote-debugging-port=[0-9]\+' | head -1 | cut -d= -f2)
   ```

4. Run the spec, then capture. A failing test is fine when the lesson is about one.

   ```shell
   npx cypress tap run cypress/e2e/logging.cy.ts --wait --json
   node "$REPO/scripts/screenshots/devtools.mjs" --port "$PORT" --filter todos --panel-height 130 --out console-log.png
   ```

   The scripts capture whichever spec `cypress tap run` opened last. `devtools.mjs` and `window.mjs` re-run it first, so the console and the app hold only that run. Cypress can log errors of its own in the console, and `--filter` narrows it to the lesson's message. To crop a step unpinned after `--command` pinned it, run the spec again.

   `specs.mjs` needs no spec to run first. `--dialog created` writes the new spec to the project, so capture the path dialog before it. Announcements and Cypress Cloud promotions at the top of the Specs page are dismissed.

5. Look at every image, then copy it into `public/images`. The pre-commit hook compresses it and limits its width to 1920 px.

6. Stop what you started. `npx cypress tap status` prints the session's `pid`, so other Cypress sessions stay open.

   ```shell
   kill "$(npx cypress tap status --json | grep -o '"pid": [0-9]*' | grep -o '[0-9]*')"
   kill "$XVFB_PID"
   ```

## The course app and the Real World App

Run the lesson's code in the app it's about. Both apps use port 3000, so run one at a time.

1. Clone the app and start it. Keep the folder's name, because it shows in the browser tab.

   ```shell
   # The course app
   git clone -b final https://github.com/cypress-io/cypress-realworld-testing-course-app
   cd cypress-realworld-testing-course-app
   npm ci
   npm run build && npm start
   ```

   Use the production build. With `npm run dev`, Next.js hides the page until its JavaScript loads, and a step pinned right after `cy.visit()` can show a blank page. The app loads its font from `rsms.me`, so allow that host if your network is restricted.

   ```shell
   # The Real World App
   git clone https://github.com/cypress-io/cypress-realworld-app
   cd cypress-realworld-app
   yarn install --frozen-lockfile
   yarn dev
   ```

2. In a second terminal, set `REPO` to the root of this repo, after `yarn install`. Compare `npx cypress --version` with `npm view cypress version`, and update Cypress in your clone if it's behind.

3. Put the lesson's code in the spec it names. The `final` branch has the finished tests, so cut a spec back to the step the lesson is on. To show one test of a long spec, add `.only` to it.

4. Add this config next to the app's own. It keeps the app's settings and adds the flags. For `devtools.mjs`, also add `--auto-open-devtools-for-tabs` and use the [larger size](#window-size-and-scale) for the window and the Xvfb screen.

   ```ts
   // cypress.capture.config.ts
   import { defineConfig } from "cypress"
   import appConfig from "./cypress.config"

   export default defineConfig({
     ...appConfig,
     e2e: {
       ...appConfig.e2e,
       setupNodeEvents(on, config) {
         on("before:browser:launch", (browser, launchOptions) => {
           // Drops the "controlled by automated test software" bar
           launchOptions.args = launchOptions.args.filter(
             (arg) => arg !== "--enable-automation"
           )
           launchOptions.args.push(
             "--force-device-scale-factor=2",
             "--remote-allow-origins=*",
             "--window-position=0,0",
             "--window-size=1201,801"
           )
           return launchOptions
         })
         return appConfig.e2e?.setupNodeEvents?.(on, config)
       },
     },
   })
   ```

5. Follow [Capture](#capture) from step 3, with a `2400x1600x24` screen (`3000x1900x24` for `devtools.mjs`) and this command to open Cypress:

   ```shell
   npx cypress open --e2e --browser chrome --config-file cypress.capture.config.ts > open.log 2>&1 &
   ```

   For example, this captures the course app with the `eq` step pinned:

   ```shell
   npx cypress tap run cypress/e2e/home.cy.ts --wait --json
   node "$REPO/scripts/screenshots/window.mjs" --port "$PORT" --command .command-name-eq --out eq-step.png
   ```

## The launch window

The launch window is where you choose a testing type and a browser. It belongs to Cypress itself, not the test browser, so it needs its own flags and port.

1. Use a project in the state the lesson describes. “Not Configured” and “Configuration files” only show in a project without a Cypress config, so for those, clone the course app's `start` branch and run `npm install cypress --save-dev`.

2. Install the browsers the image should list, because Cypress shows only the ones it finds. `npx cypress info` prints them. Our lessons use Chrome. On Debian or Ubuntu:

   ```shell
   curl -O https://dl.google.com/linux/direct/google-chrome-stable_current_amd64.deb
   sudo apt-get update && sudo apt-get install -y ./google-chrome-stable_current_amd64.deb
   ```

3. Open Cypress with no testing type or browser:

   ```shell
   export DISPLAY=:78
   Xvfb $DISPLAY -screen 0 2400x1600x24 > /dev/null 2>&1 &
   XVFB_PID=$!
   ELECTRON_EXTRA_LAUNCH_ARGS="--remote-debugging-port=9333 --remote-allow-origins=* --force-device-scale-factor=2" \
     npx cypress open > open.log 2>&1 &
   timeout 90 bash -c 'until curl -s 127.0.0.1:9333/json/list | grep -q __launchpad; do sleep 1; done'
   ```

4. Capture the screens in this order. The script clicks through to the one you name and can't go back.

   ```shell
   node "$REPO/scripts/screenshots/launch.mjs" --screen testing-type --out choose-testing-type.png
   node "$REPO/scripts/screenshots/launch.mjs" --screen config-files --out configuration-files.png
   node "$REPO/scripts/screenshots/launch.mjs" --screen browsers --out choose-a-browser.png
   ```

   `config-files` makes Cypress write its config and support files to the project. In a project that already has them, skip it.

5. Stop what you started. `npx cypress tap status` doesn't list a launch window, and can print another session's `pid`, so find Cypress by its port.

   ```shell
   kill "$(lsof -ti tcp:9333 -sTCP:LISTEN)"
   kill "$XVFB_PID"
   ```

   To go on to the Specs page, add `cypress.capture.config.ts` and [open Cypress with it](#the-course-app-and-the-real-world-app).

## Pages without Cypress

For a page of the course app or the Real World App with no Cypress in it, use [Playwright](https://playwright.dev/docs/screenshots) at a 2x scale. Start the app. Then, in a folder outside the repo, run `npm install playwright`, save this script, and run it with `node page.cjs http://localhost:3000 home-page.png`:

```js
// page.cjs
const { chromium } = require("playwright")

async function capture(url, out) {
  const browser = await chromium.launch({ channel: "chrome" })
  const page = await browser.newPage({
    viewport: { width: 1200, height: 800 },
    deviceScaleFactor: 2,
  })
  await page.goto(url, { waitUntil: "networkidle" })
  await page.screenshot({ path: out })
  await browser.close()
}

capture(process.argv[2], process.argv[3])
```

Add `fullPage: true` to `page.screenshot()` for a page that's longer than the window. The image has no address bar, so the alt text shouldn't mention one.

## Editing the scripts

- Pass `defaultViewport: null` to `puppeteer.connect()`, or Puppeteer resizes the Cypress window.
- End with `browser.disconnect()`. `close()` quits the browser, and Cypress with it.

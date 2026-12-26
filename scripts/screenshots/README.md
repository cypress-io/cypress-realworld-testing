# Capturing Cypress App screenshots

Screenshots of the Cypress App go stale as its UI changes. Recapture them from a real run with the scripts here. They're adapted from [cypress-documentation's](https://github.com/cypress-io/cypress-documentation/tree/main/scripts/screenshots), which also cover capturing with `cy.screenshot()` and pinned steps without DevTools. Cypress Cloud is out of scope, because it needs a signed-in account.

## Principles

- **Run the lesson's code sample word for word** on the latest Cypress. If the lesson doesn't show the test, add it. Never edit or mock up an image.
- **Recapturing:** overwrite the existing file, so its path doesn't change. **Adding:** use `public/images/<course>/<slug>/<what-it-shows>.png`.
- **Check the image against the lesson.** Everything the text and the alt text mention has to be in it. Update the alt text if it no longer fits.
- **Add an image only when it shows what text can't**, and keep the facts in the text too.

## Pick a script

| Capturing                                       | Command                             |
| ----------------------------------------------- | ----------------------------------- |
| The browser window with a step's console output | `devtools.mjs --command <row>`      |
| The browser window with an element inspected    | `devtools.mjs --inspect <selector>` |
| Only the DevTools panel, on the Console tab     | `devtools.mjs --panel-height <px>`  |
| Command Log rows, or a whole test               | `crop.mjs --rows <selector>`        |

A Command Log row is `.command-name-<command>`, such as `.command-name-eq`. A whole test is `.test`. If a test has several rows for the same command, add `--nth 2` to `--command` to pin the second.

## Capture

You need the Node version in `.nvmrc` (`puppeteer-core` doesn't install on Node older than 22.12), Xvfb, ImageMagick (`import`), and a Chromium-based browser. Work in a scratch project outside this repo.

1. Create the scratch project. Its folder name shows in the browser tab.

   ```shell
   REPO=$PWD # the root of this repo, after `yarn install`
   SCRATCH=$(mktemp -d)
   mkdir -p "$SCRATCH/todo-app/cypress/e2e" && cd "$SCRATCH/todo-app"
   ln -s "$REPO/node_modules" node_modules
   echo '{ "compilerOptions": { "types": ["cypress"] } }' > tsconfig.json
   ```

2. Copy the lesson's sample into `cypress/e2e`, and add this config. The flags give 2x output, dock DevTools, and let the scripts connect.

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
           launchOptions.args.push(
             "--force-device-scale-factor=2",
             "--remote-allow-origins=*",
             "--auto-open-devtools-for-tabs",
             "--window-position=0,0",
             "--window-size=1500,950"
           )
           return launchOptions
         })
       },
     },
   })
   ```

3. Start the Cypress App on an Xvfb screen exactly twice the window size, so the window fills it. `--browser` also takes `chrome`.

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

   Both scripts capture whichever spec `cypress tap run` opened last. `devtools.mjs` re-runs it first, so the console holds only that run. Cypress can log errors of its own there, and `--filter` narrows the console to the lesson's message. To capture a step unpinned after `--command` pinned it, run the spec again.

5. Look at every image, then copy it into `public/images`. The pre-commit hook compresses it and limits its width to 1920 px.

6. Stop what you started. `npx cypress tap status` prints the session's `pid`, so other Cypress sessions stay open.

   ```shell
   kill "$(npx cypress tap status --json | grep -o '"pid": [0-9]*' | grep -o '[0-9]*')"
   kill "$XVFB_PID"
   ```

## Editing the scripts

- Pass `defaultViewport: null` to `puppeteer.connect()`, or Puppeteer resizes the Cypress window.
- End with `browser.disconnect()`. `close()` quits the browser, and Cypress with it.

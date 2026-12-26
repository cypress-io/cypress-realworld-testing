#!/usr/bin/env node
//   node scripts/screenshots/devtools.mjs --port 39121 \
//     --command .command-name-eq --out browser-console.png
//   node scripts/screenshots/devtools.mjs --port 39121 \
//     --inspect ".todo-list li" --out browser-dev-tools.png
//   node scripts/screenshots/devtools.mjs --port 39121 \
//     --filter todos --panel-height 130 --out console-log.png

import { parseArgs } from "node:util"
import {
  captureScreen,
  connect,
  must,
  parkMouse,
  pinCommand,
  rerunSpec,
  runnerPage,
  setCommandLogEdge,
  sleep,
} from "./runner.mjs"

const { values: args } = parseArgs({
  options: {
    port: { type: "string" },
    command: { type: "string" },
    nth: { type: "string", default: "1" },
    inspect: { type: "string" },
    filter: { type: "string" },
    "panel-height": { type: "string" }, // CSS px
    out: { type: "string" },
  },
})
const port = must(args.port, "--port is required")
const out = must(args.out, "--out is required")
must(process.env.DISPLAY, "Set DISPLAY to the Xvfb display Cypress runs on")

const browser = await connect(port)
const page = must(await runnerPage(browser), "No runner page (URL with /__/)")
const devtools = await must(
  browser.targets().find((t) => t.url().startsWith("devtools://")),
  "No docked DevTools. Launch with --auto-open-devtools-for-tabs"
).asPage()

await devtools.locator('::-p-aria(Console[role="tab"])').click()
await setCommandLogEdge(page, 515) // leaves room for the app preview

// The console keeps messages from earlier runs, so clear it and run again
await devtools.locator('>>> [aria-label^="Clear console"]').click()
await rerunSpec(page)

// DevTools remembers the filter between sessions, so always replace it
await devtools.locator('::-p-aria([name="Filter"][role="combobox"])').click()
await devtools.keyboard.down("Control")
await devtools.keyboard.press("a")
await devtools.keyboard.up("Control")
await devtools.keyboard.press("Backspace")
if (args.filter) await devtools.keyboard.type(args.filter)

if (args.command) {
  await pinCommand(page, args.command, args.nth)
}

if (args.inspect) {
  // `inspect()` exists only in the DevTools console, so type it there
  await devtools
    .locator('::-p-aria([role="textbox"][name="Console prompt"])')
    .click()
  await devtools.keyboard.type(
    `inspect(document.querySelector("iframe.aut-iframe").contentDocument.querySelector(${JSON.stringify(
      args.inspect
    )}))`
  )
  await devtools.keyboard.press("Escape") // closes the autocomplete menu
  await devtools.keyboard.press("Enter")
}

await parkMouse(devtools)
await parkMouse(page)
await sleep(2500) // the click flashes "Printed output to your console"

const panelHeight = args["panel-height"]
if (panelHeight) {
  // The DevTools page spans the window, and Cypress covers its left side
  const left = await page.evaluate(() => innerWidth)
  const right = await devtools.evaluate(() => innerWidth)
  await devtools.screenshot({
    path: out,
    clip: { x: left, y: 0, width: right - left, height: Number(panelHeight) },
  })
} else {
  captureScreen(out)
}
await browser.disconnect()

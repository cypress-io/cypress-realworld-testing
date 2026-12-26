#!/usr/bin/env node
//   node scripts/screenshots/devtools.mjs --port 39121 \
//     --command .command-name-eq --out browser-console.png
//   node scripts/screenshots/devtools.mjs --port 39121 \
//     --inspect ".todo-list li" --out browser-dev-tools.png
//   node scripts/screenshots/devtools.mjs --port 39121 \
//     --filter todos --panel-height 130 --out console-log.png

import { execFileSync } from "node:child_process"
import { parseArgs } from "node:util"
import {
  connect,
  frameWith,
  must,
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
const reporter = must(await frameWith(page, ".restart"), "No rerun button")
await reporter.locator(".restart").click()
await sleep(500)
await reporter.waitForSelector(".runnable-active, .runnable-processing", {
  hidden: true,
})
await reporter.waitForSelector(".runnable-passed, .runnable-failed")
await sleep(500)

// DevTools remembers the filter between sessions, so always replace it
await devtools.locator('::-p-aria([name="Filter"][role="combobox"])').click()
await devtools.keyboard.down("Control")
await devtools.keyboard.press("a")
await devtools.keyboard.up("Control")
await devtools.keyboard.press("Backspace")
if (args.filter) await devtools.keyboard.type(args.filter)

if (args.command) {
  const frame = must(
    await frameWith(page, args.command),
    `No rows match ${args.command}`
  )
  const rows = await frame.$$(`${args.command} > .command-wrapper`)
  const row = must(
    rows[Number(args.nth) - 1],
    `No row ${args.nth} of ${rows.length} matching ${args.command}`
  )
  const isPinned = () =>
    row.evaluate((el) => el.classList.contains("command-is-pinned"))
  // Clicking a pinned row unpins it, and only a new pin prints to the console
  if (await isPinned()) await row.click()
  await row.click()
  must((await isPinned()) || null, "The row never pinned")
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

// Both panels have hover styles and tooltips
await devtools.mouse.move(0, 0)
await page.mouse.move(0, 0)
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
  // Page screenshots leave out docked DevTools, so capture the X display
  execFileSync("import", ["-window", "root", out])
}
await browser.disconnect()

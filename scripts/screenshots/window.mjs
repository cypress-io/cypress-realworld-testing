#!/usr/bin/env node
//   node scripts/screenshots/window.mjs --port 39121 --out passing-test.png
//   node scripts/screenshots/window.mjs --port 39121 \
//     --command .command-name-type --snapshot before --out before-typing.png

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
    snapshot: { type: "string" }, // "before" or "after"
    panel: { type: "string", default: "515" }, // CSS px, the Command Log's right edge
    out: { type: "string" },
  },
})
const port = must(args.port, "--port is required")
const out = must(args.out, "--out is required")
must(process.env.DISPLAY, "Set DISPLAY to the Xvfb display Cypress runs on")
if (args.snapshot) {
  must(args.command, "--snapshot needs --command")
  must(
    ["before", "after"].includes(args.snapshot) || null,
    '--snapshot is "before" or "after"'
  )
}

const browser = await connect(port)
const page = must(await runnerPage(browser), "No runner page (URL with /__/)")

// The drag takes focus from the app, which can trigger its form validation, so
// run the spec again afterwards
await setCommandLogEdge(page, Number(args.panel))
await rerunSpec(page)

if (args.command) await pinCommand(page, args.command, args.nth)

if (args.snapshot) {
  const button = await page
    .waitForSelector(`::-p-aria([name="${args.snapshot}"][role="button"])`, {
      timeout: 5000,
    })
    .catch(() => null)
  await must(button, `This step has no "${args.snapshot}" snapshot`).click()
}

await parkMouse(page)
await sleep(2500) // the click flashes "Printed output to your console"

captureScreen(out)
await browser.disconnect()

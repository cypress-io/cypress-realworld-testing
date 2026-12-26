#!/usr/bin/env node
//   node scripts/screenshots/specs.mjs --port 39121 --out specs-list.png
//   node scripts/screenshots/specs.mjs --port 39121 --dialog path \
//     --spec cypress/e2e/home.cy.ts --out new-spec-path.png
//   node scripts/screenshots/specs.mjs --port 39121 --dialog created \
//     --spec cypress/e2e/home.cy.ts --out spec-created.png

import { parseArgs } from "node:util"
import {
  captureScreen,
  connect,
  must,
  parkMouse,
  runnerPage,
  sleep,
} from "./runner.mjs"

const { values: args } = parseArgs({
  options: {
    port: { type: "string" },
    dialog: { type: "string" }, // "path" or "created", which writes the file
    spec: { type: "string" }, // replaces the path Cypress suggests
    out: { type: "string" },
  },
})
const port = must(args.port, "--port is required")
const out = must(args.out, "--out is required")
must(process.env.DISPLAY, "Set DISPLAY to the Xvfb display Cypress runs on")
if (args.dialog) {
  must(
    ["path", "created"].includes(args.dialog) || null,
    '--dialog is "path" or "created"'
  )
}

const browser = await connect(port)
const page = must(await runnerPage(browser), "No runner page (URL with /__/)")
const button = (name) => `::-p-aria([name="${name}"][role="button"])`

// A dialog left open by an earlier capture covers the page
const close = await page.$(`[data-cy=standard-modal] ${button("Close")}`)
if (close) await close.click()
await page.locator("[data-cy=sidebar-link-specs-page]").click()

// Only a project that already has specs shows "New spec"
const newSpec = "[data-cy=new-spec-button]"
await page.waitForSelector(`${newSpec}, ${button("Create new spec")}`)

// Announcements and Cypress Cloud promotions push the list down
await sleep(1000)
const dismiss = "[data-cy$=-banner] [data-cy=alert-suffix-icon]"
while (await page.$(dismiss)) {
  await page.locator(dismiss).click()
  await sleep(500)
}

if (args.dialog) {
  if (await page.$(newSpec)) await page.locator(newSpec).click()
  await page.locator(button("Create new spec")).click()

  const input = "[data-cy=standard-modal] input"
  await page.waitForSelector(input)
  if (args.spec) await page.locator(input).fill(args.spec)
  if (args.dialog === "created") {
    await page.locator(button("Create spec")).click()
    await page.waitForSelector(
      "::-p-text(Great! The spec was successfully added)"
    )
  }
}

await parkMouse(page)
await sleep(1000) // the dialog fades in

captureScreen(out)
await browser.disconnect()

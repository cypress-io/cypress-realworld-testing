#!/usr/bin/env node
//   node scripts/screenshots/launch.mjs --screen testing-type \
//     --out choose-testing-type.png
//   node scripts/screenshots/launch.mjs --screen config-files \
//     --out configuration-files.png
//   node scripts/screenshots/launch.mjs --screen browsers \
//     --out choose-a-browser.png

import { parseArgs } from "node:util"
import { connect, must, parkMouse, sleep } from "./runner.mjs"

const { values: args } = parseArgs({
  options: {
    port: { type: "string", default: "9333" },
    screen: { type: "string" },
    out: { type: "string" },
  },
})
const out = must(args.out, "--out is required")

// In the order Cypress shows them, with what to click to move on
const screens = [
  { name: "whats-new", next: "[data-cy=major-version-welcome-continue]" },
  { name: "testing-type", next: "[data-cy-testingtype=e2e]" },
  { name: "config-files", next: "[data-cy=continue-button]" },
  { name: "browsers", next: "[data-cy=launch-button]" },
]
const target = screens.findIndex((s) => s.name === args.screen)
must(target > 0 || null, "--screen is testing-type, config-files, or browsers")

const browser = await connect(args.port)
const page = must(
  (await browser.pages()).find((p) => p.url().includes("/__launchpad/")),
  "No launch window (URL with /__launchpad/)"
)

async function currentScreen() {
  for (let i = 0; i < 60; i++) {
    for (const [index, { next }] of screens.entries()) {
      if (await page.$(next)) return index
    }
    await sleep(500)
  }
  return must(null, "The launch window shows none of the known screens")
}

let current = await currentScreen()
while (current < target) {
  const { next } = screens[current]
  await page.locator(next).click()
  await page.waitForSelector(next, { hidden: true })
  current = await currentScreen()
}
must(
  current === target || null,
  `The launch window is already on ${screens[current].name}. ` +
    "Restart Cypress, and for config-files use a project without a Cypress config"
)

await parkMouse(page)
await sleep(1000)

// A page screenshot leaves out the menu bar, which only Linux and Windows show
await page.screenshot({ path: out })
await browser.disconnect()

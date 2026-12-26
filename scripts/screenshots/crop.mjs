#!/usr/bin/env node
// @ts-check
//
// Crop Command Log rows from a `cypress open` session. Widens the Command Log
// so no row wraps, then clips a screenshot to the rows matching `--rows`.
//
//   node scripts/screenshots/crop.mjs --port 39121 \
//     --rows '.command-name-focused, .command-name-assert' \
//     --out make-assertion-about-focused-element.png

import { parseArgs } from "node:util"
import {
  connect,
  frameWith,
  must,
  runnerPage,
  setCommandLogEdge,
} from "./runner.mjs"

const { values: args } = parseArgs({
  options: {
    port: { type: "string" },
    rows: { type: "string" },
    out: { type: "string" },
    width: { type: "string" }, // CSS px; defaults to the widest row
    panel: { type: "string", default: "700" }, // x to drag the panel edge to
  },
})
const port = must(args.port, "--port is required")
const rows = must(args.rows, "--rows is required")
const out = must(args.out, "--out is required")

const browser = await connect(port)
const page = must(await runnerPage(browser), "No runner page (URL with /__/)")

await setCommandLogEdge(page, Number(args.panel))

const frame = must(await frameWith(page, rows), `No rows match ${rows}`)
for (const target of [page, frame]) {
  await target.evaluate(() => getSelection()?.removeAllRanges())
}
await page.mouse.move(1200, 900) // no hover styles

const offset = must(
  await (await frame.frameElement())?.boundingBox(),
  "No Command Log frame element"
)
const boxes = await frame.$$eval(rows, (els) =>
  els.map((el) => el.getBoundingClientRect().toJSON())
)
const top = Math.min(...boxes.map((b) => b.top))
const bottom = Math.max(...boxes.map((b) => b.bottom))
const left = Math.min(...boxes.map((b) => b.left))
const right = Math.max(...boxes.map((b) => b.right))

await page.screenshot({
  path: /** @type {`${string}.png`} */ (out),
  clip: {
    x: offset.x + left,
    y: offset.y + top - 4,
    width: args.width ? Number(args.width) : right - left,
    height: bottom - top + 8,
  },
})
await browser.disconnect()

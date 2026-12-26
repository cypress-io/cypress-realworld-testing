import { execFileSync } from "node:child_process"
import puppeteer from "puppeteer-core"

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

export function must(value, message) {
  if (value === null || value === undefined) {
    console.error(message)
    process.exit(1)
  }
  return value
}

// `defaultViewport: null` stops Puppeteer from resizing the Cypress window.
// End with `browser.disconnect()`, because `close()` quits Cypress' browser.
export function connect(port) {
  return puppeteer.connect({
    browserURL: `http://127.0.0.1:${port}`,
    defaultViewport: null,
  })
}

export async function runnerPage(browser) {
  return (await browser.pages()).find((p) => p.url().includes("/__/"))
}

// The Command Log is in an about:blank iframe, so its URL can't identify it.
export async function frameWith(page, selector) {
  for (const frame of page.frames()) {
    if (await frame.$(selector)) return frame
  }
}

// Cypress remembers the width between sessions, so set it before every capture.
export async function setCommandLogEdge(page, x) {
  const handle = must(
    await (await page.$("[data-cy=panel2ResizeHandle]"))?.boundingBox(),
    "No Command Log resize handle"
  )
  const y = handle.y + handle.height / 2
  await page.mouse.move(handle.x + handle.width / 2, y)
  await page.mouse.down()
  await page.mouse.move(x, y, { steps: 10 })
  await page.mouse.up()
}

export async function rerunSpec(page) {
  const reporter = must(await frameWith(page, ".restart"), "No rerun button")
  const oldTest = must(await reporter.$(".test"), "Run a spec first")
  await reporter.locator(".restart").click()
  // Until Cypress clears the last run, its results look like a finished one
  await reporter.waitForFunction((el) => !el.isConnected, {}, oldTest)
  await reporter.waitForFunction(
    () =>
      document.querySelector(".test") &&
      document.querySelector(".restart") &&
      !document.querySelector(".runnable-active, .runnable-processing"),
    { timeout: 5 * 60 * 1000 } // specs that seed a database can be slow
  )
  await sleep(500)
}

// Rows, cards, and buttons have hover styles, and 0,0 is over the sidebar.
export function parkMouse(page) {
  return page.mouse.move(-1, -1)
}

export async function pinCommand(page, command, nth) {
  // Cypress collapses passing tests, which takes their rows off the page
  const reporter = must(await frameWith(page, ".test"), "Run a spec first")
  await reporter.$$eval(
    '.test > .collapsible > .collapsible-header-wrapper > [aria-expanded="false"]',
    (headers) => headers.forEach((header) => header.click())
  )
  await sleep(500)

  const frame = must(await frameWith(page, command), `No rows match ${command}`)
  // Direct children only, because a command's child commands render inside it
  const rows = await frame.$$(`${command} > .command-wrapper`)
  const row = must(
    rows[Number(nth) - 1],
    `No row ${nth} of ${rows.length} matching ${command}`
  )
  const isPinned = () =>
    row.evaluate((el) => el.classList.contains("command-is-pinned"))
  // Clicking a pinned row unpins it, and only a new pin prints to the console
  if (await isPinned()) await row.click()
  await row.click()
  must((await isPinned()) || null, "The row never pinned")
}

// Page screenshots leave out the tabs, the address bar, and docked DevTools, so
// this captures the X display.
export function captureScreen(out) {
  must(process.env.DISPLAY, "Set DISPLAY to the Xvfb display Cypress runs on")
  execFileSync("import", ["-window", "root", out])
}

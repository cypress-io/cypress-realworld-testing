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

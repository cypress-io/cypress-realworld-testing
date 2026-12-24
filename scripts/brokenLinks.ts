import {
  checkLink,
  getPageLinks,
  mapWithLimit,
  ON_LINKS_URL,
  parseOnLinks,
} from "./linkChecks"

const link = require("linkinator")

const SITE_URL = "http://localhost:3000"

// Some pages are only linked from menus that render in the browser, so a crawl
// from the home page misses them. `yarn build` lists every page in the sitemap.
async function getSitemapPages(): Promise<string[]> {
  const response = await fetch(`${SITE_URL}/sitemap-0.xml`)
  if (!response.ok) {
    console.warn(
      "No sitemap-0.xml, so only pages reached by crawling are checked."
    )
    return []
  }
  const sitemap = await response.text()
  return Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)).map(
    // Without SITE_URL set at build time, next-sitemap writes "undefined" as the origin.
    ([, loc]) => SITE_URL + loc.replace(/^(undefined|https?:\/\/[^/]+)/, "")
  )
}

async function getOnLinks(): Promise<Set<string>> {
  try {
    const response = await fetch(ON_LINKS_URL)
    if (!response.ok) throw new Error(`status ${response.status}`)
    return parseOnLinks(await response.text())
  } catch (error) {
    console.warn(
      `Couldn't load ${ON_LINKS_URL} (${error.message}), so on.cypress.io links are reported as redirects.`
    )
    return new Set()
  }
}

async function getLinkParents(pages: string[]): Promise<Map<string, string[]>> {
  const parents = new Map<string, string[]>()
  const pageLinks = await mapWithLimit(pages, 10, async (page) => {
    const response = await fetch(page)
    return getPageLinks(await response.text(), page)
  })
  pages.forEach((page, i) => {
    pageLinks[i].forEach((url) => {
      parents.set(url, [...(parents.get(url) || []), new URL(page).pathname])
    })
  })
  return parents
}

export default async function complex() {
  // create a new `LinkChecker` that we'll use to run the scan.
  const checker = new link.LinkChecker()

  const pages = new Set<string>()

  // Respond to the beginning of a new page being scanned
  checker.on("pagestart", (url) => {
    pages.add(new URL(url.pathname, SITE_URL).href)
    console.log(`Scanning ${url}`)
  })

  // After a page is scanned, check out the results!
  checker.on("link", (result) => {
    // check the specific url that was scanned
    console.log(`URL: ${result.url}`)

    // How did the scan go?  Potential states are `BROKEN`, `OK`, and `SKIPPED`
    console.log(`State: ${result.state}`)

    // What was the status code of the response?
    console.log(`Status: ${result.status}`)

    // What page linked here?
    console.log(`Parent: ${result.parent}`)

    console.log("\n")
  })

  // Go ahead and start the scan! As events occur, we will see them above.
  const result = await checker.check({
    path: Array.from(new Set([`${SITE_URL}/`, ...(await getSitemapPages())])),
    recurse: true,
    directoryListing: true,
    linksToSkip: [
      "https://github.com/cypress-io/cypress-realworld-testing",
      "_next",
    ],
  })

  // Check to see if the scan passed!
  console.log(result.passed ? "PASSED :D" : "FAILED :(")

  // How many links did we scan?
  console.log(`Scanned total of ${result.links.length} links!`)

  // The final result will contain the list of checked links, and the pass/fail
  const brokenLinks = result.links.filter((x) => x.state === "BROKEN")

  // linkinator doesn't report redirects or anchors, so check those ourselves
  const onLinks = await getOnLinks()
  const parents = await getLinkParents(Array.from(pages).sort())
  const checked = await mapWithLimit(Array.from(parents.keys()), 10, (url) =>
    checkLink(url, onLinks)
  )
  const redirects = checked.filter((x) => x.redirects && !x.error)
  const missingAnchors = checked.filter((x) => x.missingAnchor)
  const unchecked = checked.filter((x) => x.error)

  const printParents = (url: string) =>
    parents.get(url).forEach((page) => console.log(`    on ${page}`))

  console.log("\nBROKEN LINKS")
  brokenLinks.forEach((x) => {
    console.log(`  ${x.url} (status ${x.status})`)
    console.log(`    on ${x.parent}`)
  })

  console.log("\nLINKS THAT REDIRECT")
  redirects.forEach((x) => {
    console.log(`  ${x.url}`)
    console.log(`    -> ${x.finalUrl} (${x.statuses.join(", ")})`)
    printParents(x.url)
  })

  console.log("\nANCHORS WITH NO MATCHING HEADING")
  missingAnchors.forEach((x) => {
    console.log(`  ${x.url}`)
    printParents(x.url)
  })

  // Don't let a link that wouldn't load pass for one with nothing wrong
  console.log("\nNOT CHECKED FOR REDIRECTS OR ANCHORS")
  unchecked.forEach((x) => console.log(`  ${x.url} (${x.error})`))

  console.log(
    `\nScanned ${pages.size} pages and ${checked.length} unique links.`
  )
  console.log(`Detected ${brokenLinks.length} broken links.`)
  console.log(`Detected ${redirects.length} links that redirect.`)
  console.log(
    `Detected ${missingAnchors.length} anchors with no matching heading.`
  )
  console.log(
    `Couldn't check ${unchecked.length} links for redirects or anchors.`
  )
}

complex()

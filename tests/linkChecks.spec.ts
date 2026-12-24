import { expect } from "chai"
import http from "http"
import { AddressInfo } from "net"
import {
  checkLink,
  getPageLinks,
  hasAnchor,
  parseOnLinks,
} from "../scripts/linkChecks"

describe("link checks", () => {
  describe("getPageLinks", () => {
    it("resolves each http link once and skips everything else", () => {
      const html = `
        <a class="x" href="/lesson">1</a>
        <a href='https://docs.cypress.io/?a=1&amp;b=2#Top'>2</a>
        <a href="/lesson">again</a>
        <a href="mailto:hi@example.com">3</a>
        <!-- <a href="/commented-out">4</a> -->
        <link href="/style.css">`

      expect(getPageLinks(html, "http://localhost:3000/course")).to.deep.equal([
        "http://localhost:3000/lesson",
        "https://docs.cypress.io/?a=1&b=2#Top",
      ])
    })
  })

  describe("hasAnchor", () => {
    const html = `
      <h2 class="anchor" id="Fixtures">Fixtures</h2>
      <h2 id=Unquoted>Unquoted</h2>
      <h2 id="user-content-readme-section">From GitHub</h2>
      <h2 id="café">Accented</h2>
      <h2 data-id="Not-An-Id">No id</h2>
      <script>const a = '<h2 id="In-Script">'</script>`

    it("finds ids however they are written", () => {
      for (const hash of [
        "#Fixtures",
        "#Unquoted",
        "#readme-section",
        "#caf%C3%A9",
        "#",
        "#top",
      ]) {
        expect(hasAnchor(html, hash), hash).to.eq(true)
      }
    })

    it("is case sensitive and ignores ids that aren't elements'", () => {
      for (const hash of ["#fixtures", "#Fix", "#Not-An-Id", "#In-Script"]) {
        expect(hasAnchor(html, hash), hash).to.eq(false)
      }
    })
  })

  describe("checkLink", () => {
    let server: http.Server
    let base: string

    before((done) => {
      server = http.createServer((req, res) => {
        const redirects = {
          "/old": "/new",
          "/old-with-anchor": "/new#Section",
          "/loop": "/loop",
        }
        if (redirects[req.url]) {
          res.writeHead(301, { location: redirects[req.url] }).end()
        } else if (req.url === "/new") {
          res.writeHead(200, { "content-type": "text/html" })
          res.end('<h2 id="Section">Section</h2>')
        } else {
          res.writeHead(404).end()
        }
      })
      server.listen(0, "127.0.0.1", () => {
        base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
        done()
      })
    })

    after((done) => {
      server.close(done)
    })

    it("passes a link that loads with its anchor in place", async () => {
      const link = await checkLink(`${base}/new#Section`)
      expect(link).to.include({ redirects: false, missingAnchor: false })
      expect(link.error).to.eq(undefined)
    })

    it("reports a redirect and carries the anchor across it", async () => {
      const link = await checkLink(`${base}/old#Section`)
      expect(link).to.include({
        redirects: true,
        missingAnchor: false,
        finalUrl: `${base}/new#Section`,
      })
      expect(link.statuses).to.deep.equal([301, 200])
    })

    it("uses the anchor a redirect sets", async () => {
      const link = await checkLink(`${base}/old-with-anchor#Gone`)
      expect(link).to.include({
        missingAnchor: false,
        finalUrl: `${base}/new#Section`,
      })
    })

    it("reports a missing anchor, with or without a redirect", async () => {
      expect((await checkLink(`${base}/new#Gone`)).missingAnchor).to.eq(true)
      expect((await checkLink(`${base}/old#Gone`)).missingAnchor).to.eq(true)
    })

    it("doesn't report a listed short link, but still checks its anchor", async () => {
      const onLinks = parseOnLinks(`- [old](${base}/old) → ${base}/new`)
      const link = await checkLink(`${base}/old#Gone`, onLinks)
      expect(link).to.include({ redirects: false, missingAnchor: true })
    })

    it("says when a link couldn't be checked", async () => {
      expect((await checkLink(`${base}/missing`)).error).to.eq("status 404")
      expect((await checkLink(`${base}/loop`)).error).to.match(/redirects/)
    })
  })

  it("reads short links from llms-links.txt", () => {
    const text = [
      "- [visit](https://on.cypress.io/visit) → https://docs.cypress.io/api/commands/visit",
      "- [Upper](https://on.cypress.io/Upper) → https://docs.cypress.io/ (forwards all query params)",
      "See https://docs.cypress.io/llms.txt.",
    ].join("\n")

    expect(Array.from(parseOnLinks(text))).to.deep.equal([
      "https://on.cypress.io/visit",
      "https://on.cypress.io/upper",
    ])
  })
})

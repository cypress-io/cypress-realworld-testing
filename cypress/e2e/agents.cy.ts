const SITE_URL = "https://learn.cypress.io"

// Without SITE_URL set at build time, next-sitemap writes "undefined" as the origin.
const toPath = (loc: string) =>
  loc.replace(/^(undefined|https?:\/\/[^/]+)/, "") || "/"

const getSitemapPaths = () =>
  cy
    .request("/sitemap-0.xml")
    .then(({ body }) =>
      Array.from<RegExpMatchArray>(body.matchAll(/<loc>([^<]+)<\/loc>/g)).map(
        ([, loc]) => toPath(loc)
      )
    )

const markdownPath = (path: string) => (path === "/" ? "/index" : path) + ".md"

const parsePage = (html: string) =>
  new DOMParser().parseFromString(html, "text/html")

describe("Pages for agents and search engines", () => {
  it("has a Markdown copy of every page in the sitemap", () => {
    getSitemapPaths().then((paths) => {
      expect(paths).to.have.length.above(50)

      paths.forEach((path) => {
        cy.request({ url: markdownPath(path), log: false }).then(
          ({ body, headers }) => {
            expect(headers["content-type"], path).to.match(/^text\/markdown/)
            expect(body, path).to.include(`\nurl: "${SITE_URL}${path}"\n`)
          }
        )
      })
    })
  })

  it("lists every lesson in the sitemap in llms.txt", () => {
    cy.request("/llms.txt").then(({ body }) => {
      getSitemapPaths().then((paths) => {
        const lessons = paths.filter((path) => path.split("/").length === 3)

        expect(body.match(/^- \[/gm)).to.have.length(lessons.length)
        lessons.forEach((path) => {
          expect(body).to.include(`(${SITE_URL}${path}.md)`)
        })
      })
    })
  })

  it("has no dates in the sitemap", () => {
    cy.request("/sitemap-0.xml")
      .its("body")
      .should("not.contain", "<lastmod>")
      .and("not.contain", "<changefreq>")
  })

  it("has unique canonical and social tags on every page", () => {
    const seen: Record<string, string[]> = {
      'link[rel="canonical"]': [],
      'link[rel="alternate"][type="text/markdown"]': [],
      'meta[property="og:url"]': [],
      'meta[property="og:title"]': [],
      'meta[property="og:description"]': [],
      'meta[name="twitter:title"]': [],
      'meta[name="twitter:description"]': [],
    }

    getSitemapPaths().then((paths) => {
      paths.forEach((path) => {
        cy.request({ url: path, log: false }).then(({ body }) => {
          const page = parsePage(body)

          Object.entries(seen).forEach(([selector, values]) => {
            const tags = page.head.querySelectorAll(selector)
            expect(tags, `${selector} on ${path}`).to.have.length(1)
            values.push(
              tags[0].getAttribute("href") || tags[0].getAttribute("content")
            )
          })

          expect(page.head.querySelector("script").src, path).to.match(
            /^https:\/\/cmp\.osano\.com\/.+\/osano\.js$/
          )
        })
      })

      cy.then(() => {
        Object.entries(seen).forEach(([selector, values]) => {
          expect(new Set(values).size, selector).to.equal(paths.length)
        })
      })
    })
  })

  it("describes a lesson with structured data that matches the page", () => {
    cy.visit(
      "/testing-your-first-application/installing-cypress-and-writing-your-first-test"
    )
    cy.get('body script[type="application/ld+json"]')
      .should("have.length", 1)
      .invoke("text")
      .then(JSON.parse)
      .its("@graph")
      .then(([resource, breadcrumbs]) => {
        cy.title().should("contain", resource.name)
        cy.get(`iframe[src^="${resource.video[0].embedUrl}"]`).should("exist")
        cy.get('nav[aria-label="Breadcrumb"] li').each(($item, i) => {
          expect($item.text().trim()).to.equal(
            breadcrumbs.itemListElement[i].name
          )
        })
      })
  })

  it("describes a course with structured data that matches the page", () => {
    cy.visit("/cypress-fundamentals")
    cy.get('body script[type="application/ld+json"]')
      .invoke("text")
      .then(JSON.parse)
      .then((course) => {
        expect(course["@type"]).to.equal("Course")
        cy.contains("h1", course.name)
        cy.contains(course.description)
        course.hasPart.forEach(({ name }) => cy.contains(name))
      })
  })
})

export {}

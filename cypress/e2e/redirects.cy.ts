// Bookmarks, search results, and other sites still link to these URLs.
const FIRST_APPLICATION = "/testing-your-first-application"
const FIRST_TEST = `${FIRST_APPLICATION}/installing-cypress-and-writing-your-first-test`
const CYPRESS_IN_CI = "/advanced-cypress-concepts/running-cypress-in-ci"

const redirects = {
  "/tutorials": FIRST_APPLICATION,
  "/tutorials/creating-a-shopify-partners-store": FIRST_APPLICATION,
  "/tutorials/creating-the-next-js-app": FIRST_APPLICATION,
  "/tutorials/writing-end-to-end-tests-with-cypress": FIRST_TEST,
  "/tutorials/running-our-tests-with-github-actions": CYPRESS_IN_CI,
  "/tutorials/running-our-tests-in-parallel-with-cypress-dashboard":
    CYPRESS_IN_CI,
  "/tutorials/deploying-to-vercel": FIRST_APPLICATION,
}

describe("Retired tutorial URLs", function () {
  Object.entries(redirects).forEach(([source, destination]) => {
    it(`${source} permanently redirects to ${destination}`, function () {
      cy.request({ url: source, followRedirect: false }).then((response) => {
        // `next start` sends 308 for a permanent redirect; Cloudflare Pages
        // sends the 301 set in public/_redirects.
        expect(response.status).to.be.oneOf([301, 308])
        expect(response.redirectedToUrl).to.eq(
          `${Cypress.config("baseUrl")}${destination}`
        )
      })

      cy.visit(source)
      cy.location("pathname").should("eq", destination)
      cy.get("h1").should("be.visible")
    })

    it(`${source}/ lands on ${destination}`, function () {
      cy.visit(`${source}/`)
      cy.location("pathname").should("eq", destination)
    })
  })
})

export {}

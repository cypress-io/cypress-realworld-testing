if (Cypress.platform === "linux") {
  describe("Robots.txt", function () {
    it("allows all pages to be crawled", function () {
      cy.request("/robots.txt").its("body").should("contain", "Allow: /")
    })

    it("allows all user agents", function () {
      cy.request("/robots.txt").its("body").should("contain", "User-agent: *")
    })

    it("tells AI companies how they can use the content", function () {
      cy.request("/robots.txt")
        .its("body")
        .should(
          "contain",
          "Content-Signal: ai-train=yes, search=yes, ai-input=yes"
        )
    })

    it("has the correct Host URL", function () {
      cy.request("/robots.txt")
        .its("body")
        .should("contain", "Host: https://learn.cypress.io")
    })

    it("has the correct url for the Sitemap", function () {
      cy.request("/robots.txt")
        .its("body")
        .should("contain", "Sitemap: https://learn.cypress.io/sitemap.xml")
    })
  })
}

export {}

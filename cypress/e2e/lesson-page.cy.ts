const { _ } = Cypress
import { isMobile } from "../support/utils"

describe("Lesson Pages", () => {
  beforeEach(() => {
    cy.visit("/cypress-fundamentals/how-to-debug-failing-tests")
  })

  it("shows the challenge", () => {
    cy.getBySel("multiple-choice-challenge").should("exist")
  })

  it("displays the lightbox whenever an image is clicked", () => {
    cy.get(".prose img").first().click()
    cy.get("#modal").should("be.visible")
  })

  it("the lightbox closes when the close button is clicked", () => {
    cy.get(".prose img").first().click()
    cy.get("#modal .modal-content .close").click()
    cy.get("#modal").should("not.be.visible")
  })

  context("Table of Contents", () => {
    it("links to the correct content lesson when clicked", () => {
      cy.visit("/testing-your-first-application/app-install-and-overview")
      cy.getBySel("sidebar-toc-link-1").click({ force: true })
      cy.location("pathname").should(
        "eq",
        "/testing-your-first-application/installing-cypress-and-writing-your-first-test"
      )

      cy.getBySel("sidebar-toc-link-2").click({ force: true })
      cy.location("pathname").should(
        "eq",
        "/testing-your-first-application/how-to-test-forms-and-custom-cypress-commands"
      )

      cy.getBySel("sidebar-toc-link-4").click({ force: true })
      cy.location("pathname").should(
        "eq",
        "/testing-your-first-application/how-to-test-user-journeys"
      )
    })

    it("links to the lesson's file on GitHub", () => {
      const files = {
        "/cypress-fundamentals/command-chaining":
          "courses/cypress-fundamentals/command-chaining.mdx",
        "/real-world-examples/login-errors":
          "real-world-examples/authentication/login-errors.mdx",
        "/tutorials/deploying-to-vercel":
          "tutorials/next-js-and-shopify-store/deploying-to-vercel.mdx",
      }

      _.each(files, (file, page) => {
        cy.visit(page)
        cy.contains("a", "edit this page").should(
          "have.attr",
          "href",
          `https://github.com/cypress-io/cypress-realworld-testing/blob/main/content/${file}`
        )
      })
    })
  })
})

export {}

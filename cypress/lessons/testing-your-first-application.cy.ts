describe("testing-your-first-application/installing-cypress-and-writing-your-first-test: the finished home page spec", () => {
  // #region testing-your-first-application/installing-cypress-and-writing-your-first-test
  describe("home page", () => {
    beforeEach(() => {
      cy.visit("/")
    })

    it("the h1 contains the correct text", () => {
      cy.get("[data-test='hero-heading']").contains(
        "Testing Next.js Applications with Cypress"
      )
    })

    it("the features on the homepage are correct", () => {
      cy.get("dt").eq(0).contains("4 Courses")
      cy.get("dt").eq(1).contains("25+ Lessons")
      cy.get("dt").eq(2).contains("Free and Open Source")
    })
  })
  // #endregion
})

describe("testing-your-first-application/how-to-test-forms-and-custom-cypress-commands: the finished newsletter spec", () => {
  // #region testing-your-first-application/how-to-test-forms-and-custom-cypress-commands
  describe("Newsletter Subscribe Form", () => {
    beforeEach(() => {
      cy.visit("/")
    })

    it("allows users to subscribe to the email list", () => {
      cy.getByData("email-input").type("tom@aol.com")
      cy.getByData("submit-button").click()
      cy.getByData("success-message").should("exist").contains("tom@aol.com")
    })

    it("does NOT allow an invalid email address", () => {
      cy.getByData("email-input").type("tom")
      cy.getByData("submit-button").click()
      cy.getByData("success-message").should("not.exist")
    })

    it("does NOT allow already subscribed email addresses", () => {
      cy.getByData("email-input").type("john@example.com")
      cy.getByData("submit-button").click()
      cy.getByData("server-error-message")
        .should("exist")
        .contains("already exists. Please use a different email address.")
    })
  })
  // #endregion
})

describe("testing-your-first-application/how-to-test-multiple-pages: the finished home page spec", () => {
  // #region testing-your-first-application/how-to-test-multiple-pages
  describe("Home page", () => {
    beforeEach(() => {
      cy.visit("/")
    })

    context("Hero section", () => {
      it("the h1 contains the correct text", () => {
        cy.getByData("hero-heading").contains(
          "Testing Next.js Applications with Cypress"
        )
      })

      it("the features on the homepage are correct", () => {
        cy.get("dt").eq(0).contains("4 Courses")
        cy.get("dt").eq(1).contains("25+ Lessons")
        cy.get("dt").eq(2).contains("Free and Open Source")
      })
    })

    context("Courses section", () => {
      it("Course: Testing Your First Next.js Application", () => {
        cy.getByData("course-0").find("a").contains("Get started").click()
        cy.location("pathname").should(
          "equal",
          "/testing-your-first-application"
        )
      })

      it("Course: Testing Foundations", () => {
        cy.getByData("course-1").find("a").contains("Get started").click()
        cy.location("pathname").should("equal", "/testing-foundations")
      })

      it("Course: Cypress Fundamentals", () => {
        cy.getByData("course-2").find("a").contains("Get started").click()
        cy.location("pathname").should("equal", "/cypress-fundamentals")
      })
    })
  })
  // #endregion
})

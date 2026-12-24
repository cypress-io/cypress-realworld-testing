beforeEach(() => {
  cy.visit("/")
})

it("testing-your-first-application/installing-cypress-and-writing-your-first-test: selecting by data-test", () => {
  cy.get("[data-test='hero-heading']").contains(
    "Testing Next.js Applications with Cypress"
  )
})

it("testing-your-first-application/installing-cypress-and-writing-your-first-test: .eq() and .contains()", () => {
  cy.get("dt").eq(0).contains("4 Courses")
  cy.get("dt")
    .eq(0)
    .contains(/4 courses/i)
  cy.get("dt").eq(1).contains("25+ Lessons")
  cy.get("dt").eq(2).contains("Free and Open Source")
})

it("testing-your-first-application/how-to-test-forms-and-custom-cypress-commands: subscribing with cy.getByData()", () => {
  cy.getByData("email-input").type("tom@aol.com")
  cy.getByData("submit-button").click()
  cy.getByData("success-message").should("exist").contains("tom@aol.com")
})

it("testing-your-first-application/how-to-test-forms-and-custom-cypress-commands: an invalid email address", () => {
  cy.getByData("email-input").type("tom")
  cy.getByData("submit-button").click()
  cy.getByData("success-message").should("not.exist")
})

it("testing-your-first-application/how-to-test-forms-and-custom-cypress-commands: an already subscribed email address", () => {
  cy.getByData("email-input").type("john@example.com")
  cy.getByData("submit-button").click()
  cy.getByData("server-error-message")
    .should("exist")
    .contains("already exists. Please use a different email address.")
})

it("testing-your-first-application/how-to-test-multiple-pages: .find(), .contains() and cy.location()", () => {
  cy.getByData("course-0").find("a").contains("Get started").click()
  cy.location("pathname").should("equal", "/testing-your-first-application")
})

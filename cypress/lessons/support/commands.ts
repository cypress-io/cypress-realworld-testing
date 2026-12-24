// The sample from testing-your-first-application/how-to-test-forms-and-custom-cypress-commands.
// Keep it alone in this file: another import or export would hide a missing
// `export {}` from tsc.
declare global {
  namespace Cypress {
    interface Chainable {
      getByData(dataTestAttribute: string): Chainable<JQuery<HTMLElement>>
    }
  }
}

Cypress.Commands.add("getByData", (selector) => {
  return cy.get(`[data-test=${selector}]`)
})

export {}

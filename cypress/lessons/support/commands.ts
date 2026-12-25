// Keep this sample alone in the file: another import or export would hide a
// missing `export {}` from tsc.
// #region testing-your-first-application/how-to-test-forms-and-custom-cypress-commands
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
// #endregion

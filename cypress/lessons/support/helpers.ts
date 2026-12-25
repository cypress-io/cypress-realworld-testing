declare global {
  namespace Cypress {
    interface Chainable {
      getBySel(
        selector: string,
        options?: Partial<Loggable & Timeoutable & Withinable & Shadow>
      ): Chainable<JQuery<HTMLElement>>
      getBySelLike(
        selector: string,
        options?: Partial<Loggable & Timeoutable & Withinable & Shadow>
      ): Chainable<JQuery<HTMLElement>>
      database(
        operation: "find",
        entity: "users"
      ): Chainable<{ username: string }>
    }
  }
}

// #region advanced-cypress-concepts/building-the-right-cypress-commands
Cypress.Commands.add("getBySel", (selector, ...args) => {
  return cy.get(`[data-test=${selector}]`, ...args)
})
// #endregion

Cypress.Commands.add("getBySelLike", (selector, ...args) => {
  return cy.get(`[data-test*=${selector}]`, ...args)
})

Cypress.Commands.add("database", () => {
  return cy.fixture("users.json").its(0)
})

export {}

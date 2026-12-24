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
      loginByApi(username: string, password: string): Chainable<Response<any>>
    }
  }
}

Cypress.Commands.add("getBySel", (selector, ...args) => {
  return cy.get(`[data-test=${selector}]`, ...args)
})

Cypress.Commands.add("getBySelLike", (selector, ...args) => {
  return cy.get(`[data-test*=${selector}]`, ...args)
})

Cypress.Commands.add("loginByApi", (username, password) => {
  return cy.request("POST", "/login", {
    username,
    password,
  })
})

export {}

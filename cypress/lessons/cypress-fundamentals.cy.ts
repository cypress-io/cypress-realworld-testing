const { _ } = Cypress

it("cypress-fundamentals/waiting-and-retry-ability: cy.wait() on an intercept alias", () => {
  cy.intercept("POST", "/users").as("signup")
  cy.visit("/")
  cy.getBySel("signup-submit").click()

  cy.wait("@signup").its("response.statusCode").should("eq", 201)
})

it("cypress-fundamentals/waiting-and-retry-ability: cy.get() on an element alias", () => {
  cy.visit("/")
  cy.get("table").find("tr").as("rows")

  cy.get("@rows").should("have.length", 2)
})

it("cypress-fundamentals/how-to-write-a-test: arrange, act, assert", () => {
  cy.visit("/")
  cy.get(".new-todo").type("Buy Milk{enter}")
  cy.get(".todo-list li").should("have.length", 1)
})

it("cypress-fundamentals/command-chaining: chaining off a yielded subject", () => {
  cy.visit("/")
  cy.get(".new-todo").type("Buy Milk{enter}")

  cy.get(".todo-list li").find("label").should("contain", "Buy Milk")
})

it("cypress-fundamentals/understanding-the-asynchronous-nature-of-cypress: cy.wrap() inside .then()", () => {
  cy.visit("/")

  cy.get("#toggle").then(($btn) => {
    const cls = $btn.attr("class")

    cy.wrap($btn).click().should("not.have.class", cls)
  })
})

const transactions = [{ id: 1 }]
_.each(transactions, () => {
  it("cypress-fundamentals/cypress-is-just-javascript: tests from _.each(), assertions from forEach()", () => {
    cy.visit("/")
    const comments = ["Thank you!", "Appreciate it."]

    comments.forEach((comment, index) => {
      cy.getBySelLike("comment-input").type(`${comment}{enter}`)
      cy.getBySelLike("comments-list").children().eq(index).contains(comment)
    })

    cy.getBySelLike("comments-list")
      .children()
      .should("have.length", comments.length)
  })
})

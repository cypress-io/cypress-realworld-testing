describe("cypress-fundamentals/waiting-and-retry-ability: retrying until the list loads", () => {
  // #region cypress-fundamentals/waiting-and-retry-ability
  describe("Transactions", () => {
    it("shows every transaction", () => {
      cy.visit("/")
      cy.get("[data-test='transaction-list'] li").should("have.length", 3)
    })
  })
  // #endregion
})

describe("cypress-fundamentals/waiting-and-retry-ability: waiting for a disabled button", () => {
  // #region cypress-fundamentals/waiting-and-retry-ability
  describe("Save button", () => {
    it("saves once the button is enabled", () => {
      cy.visit("/")
      cy.get("[data-test='save']").click()
      cy.contains("Saved")
    })
  })
  // #endregion
})

describe("cypress-fundamentals/waiting-and-retry-ability: cy.get() on an element alias", () => {
  // #region cypress-fundamentals/waiting-and-retry-ability
  describe("Transactions", () => {
    it("shows the newest transaction first", () => {
      cy.visit("/")
      cy.get("[data-test='transaction-list']").find("li").as("transactions")

      cy.get("@transactions").should("have.length", 3)
      cy.get("@transactions").first().should("contain", "Dinner")
    })
  })
  // #endregion
})

describe("cypress-fundamentals/waiting-and-retry-ability: cy.wait() on an intercept alias", () => {
  // #region cypress-fundamentals/waiting-and-retry-ability
  describe("User sign-up", () => {
    it("welcomes a new user", () => {
      cy.intercept("POST", "/users").as("signup")

      cy.visit("/signup")
      cy.get("[data-test='signup-username']").type("PainterJoy90")
      cy.get("[data-test='signup-submit']").click()

      cy.wait("@signup").its("response.statusCode").should("eq", 201)
      cy.contains("Welcome, PainterJoy90")
    })
  })
  // #endregion
})

it("cypress-fundamentals/how-to-write-a-test: arrange, act, assert", () => {
  cy.visit("/todos")
  // #region cypress-fundamentals/how-to-write-a-test
  cy.get(".new-todo").type("Buy Milk{enter}")
  cy.get(".todo-list li").should("have.length", 1)
  // #endregion
})

it("cypress-fundamentals/understanding-the-asynchronous-nature-of-cypress: cy.wrap() inside .then()", () => {
  cy.visit("/toggle")
  // #region cypress-fundamentals/understanding-the-asynchronous-nature-of-cypress
  cy.get("button").then(($btn) => {
    const cls = $btn.attr("class")

    cy.wrap($btn).click().should("not.have.class", cls)
  })
  // #endregion
})

it("cypress-fundamentals/cypress-is-just-javascript: commands inside forEach()", () => {
  cy.visit("/transaction")
  // #region cypress-fundamentals/cypress-is-just-javascript
  const comments = ["Thank you!", "Appreciate it."]

  comments.forEach((comment, index) => {
    cy.getBySelLike("comment-input").type(`${comment}{enter}`)
    cy.getBySelLike("comments-list").children().eq(index).contains(comment)
  })

  cy.getBySelLike("comments-list")
    .children()
    .should("have.length", comments.length)
  // #endregion
})

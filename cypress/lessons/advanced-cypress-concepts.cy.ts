import users from "./fixtures/users.json"

const isMobile = () => {
  return (
    Cypress.config("viewportWidth") <
    Cypress.expose("mobileViewportWidthBreakpoint")
  )
}

it("advanced-cypress-concepts/intercepting-network-requests: changing response headers with req.continue()", () => {
  cy.intercept("GET", "/transactions/public*", (req) => {
    req.continue((res) => {
      res.headers["x-powered-by"] = "Express"
      res.headers["date"] = new Date().toUTCString()
    })
  })
  cy.visit("/")

  cy.window()
    .then((win) => win.fetch("/transactions/public"))
    .then((response) => {
      expect(response.headers.get("x-powered-by")).to.eq("Express")
      expect(response.headers.get("date")).not.to.contain("01 Jan 2026")
      expect(response.headers.get("content-type")).to.eq("application/json")
      return response.json()
    })
    .its("results")
    .should("have.length", 3)
})

it("advanced-cypress-concepts/intercepting-network-requests: overriding an intercept with a fixture", () => {
  cy.intercept("GET", "/transactions/public*").as("publicTransactions")
  cy.intercept("GET", "/transactions/public*", {
    fixture: "public-transactions.json",
  }).as("mockedPublicTransactions")
  cy.visit("/")

  cy.wait("@mockedPublicTransactions")
  cy.getBySel("transaction-item-99").should("exist")
  cy.getBySelLike("transaction-item").should("have.length", 1)
})

it("advanced-cypress-concepts/intercepting-network-requests: modifying response data with req.continue()", () => {
  cy.intercept("POST", "/bankaccounts", (req) => {
    req.continue((res) => {
      res.body.data.listBankAccount = []
    })
  })
  cy.visit("/")

  cy.window()
    .then((win) => win.fetch("/bankaccounts", { method: "POST" }))
    .then((response) => response.json())
    .should("deep.equal", { data: { listBankAccount: [], total: 1 } })
})

it("advanced-cypress-concepts/intercepting-network-requests: aliasing a request with req.alias", () => {
  cy.intercept("POST", "/graphql", (req) => {
    const { body } = req

    if (
      body.hasOwnProperty("operationName") &&
      body.operationName === "CreateBankAccount"
    ) {
      req.alias = "gqlCreateBankAccountMutation"
    }
  })
  cy.visit("/")
  cy.window().then((win) =>
    win.fetch("/graphql", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ operationName: "CreateBankAccount" }),
    })
  )

  cy.wait("@gqlCreateBankAccountMutation")
})

it("advanced-cypress-concepts/using-data-to-build-dynamic-tests: data-test selectors with data from a variable", () => {
  const users = [
    {
      username: "John",
      password: "password123",
    },
  ]
  cy.visit("/")

  cy.get('[data-test="username"]').type(users[0].username)
  cy.get('[data-test="password"]').type(users[0].password)

  cy.getBySel("login-submit").click()
  cy.getBySel("login-message").should("have.text", "Welcome John")
})

it("advanced-cypress-concepts/using-data-to-build-dynamic-tests: cy.fixture() data inside .then()", () => {
  cy.visit("/")

  cy.fixture("users.json").then((usersData) => {
    cy.get('[data-test="username"]').type(usersData[0].username)
    cy.get('[data-test="password"]').type(usersData[0].password)
  })

  cy.getBySel("login-submit").click()
  cy.getBySel("login-message").should("have.text", "Welcome John")
})

users.forEach((user) => {
  it(`advanced-cypress-concepts/using-data-to-build-dynamic-tests: one test per fixture user in a loop (${user.username})`, () => {
    cy.visit("/")
    cy.get('[data-test="username"]').type(user.username)
    cy.get('[data-test="password"]').type(user.password)

    cy.getBySel("login-submit").click()
    cy.getBySel("login-message").should("have.text", `Welcome ${user.username}`)
  })
})

it("advanced-cypress-concepts/building-the-right-cypress-commands: cy.getBySel()", () => {
  cy.visit("/")
  cy.getBySel("signup-first-name").type("Bob")
  cy.getBySel("signup-last-name").type("Ross")
  cy.getBySel("signup-username").type("PainterJoy90")
  cy.getBySel("signup-password").type("s3cret")
  cy.getBySel("signup-confirmPassword").type("s3cret")

  cy.getBySel("signup-confirmPassword").should("have.value", "s3cret")
})

it("advanced-cypress-concepts/building-the-right-cypress-commands: cy.loginByApi()", () => {
  cy.loginByApi("jdoe", "password123").then((response) => {
    expect(response.status).to.eq(200)
  })
})

it("advanced-cypress-concepts/important-cypress-methods-you-need-to-know: .its()", () => {
  cy.wrap(["Wai Yan", "Yu"]).its(1).should("eq", "Yu")
  cy.wrap({ age: 52 }).its("age").should("eq", 52)
})

it("advanced-cypress-concepts/important-cypress-methods-you-need-to-know: .invoke() on an intercepted response", () => {
  cy.intercept("GET", "/users").as("users")
  cy.visit("/")

  cy.wait("@users")
    .its("response.body.results")
    .invoke("slice", 0, 5)
    .should("have.length", 5)
})

it("advanced-cypress-concepts/important-cypress-methods-you-need-to-know: cy.request()", () => {
  cy.request("POST", "/users", { name: "Bob" }).then((response) => {
    expect(response.body).to.have.property("name", "Bob")
  })
})

it("advanced-cypress-concepts/important-cypress-methods-you-need-to-know: .within()", () => {
  cy.visit("/")
  cy.getBySel("section-steps").within(() => {
    cy.getBySel("lesson-complete-0").should("exist")
  })
})

it("advanced-cypress-concepts/integration-and-api-tests: GET /users with cy.request()", () => {
  cy.request("GET", "/users").then((response) => {
    expect(response.status).to.eq(200)
    expect(response.body.results).length.to.be.greaterThan(1)
  })
})

it(
  "advanced-cypress-concepts/how-to-test-various-browsers-and-viewports: isMobile() on a mobile viewport",
  { viewportWidth: 375, viewportHeight: 667 },
  () => {
    expect(isMobile()).to.eq(true)
  }
)

it("advanced-cypress-concepts/how-to-test-various-browsers-and-viewports: isMobile() on a desktop viewport", () => {
  expect(isMobile()).to.eq(false)
})

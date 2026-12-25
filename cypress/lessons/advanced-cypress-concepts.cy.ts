import users from "./fixtures/users.json"
import { isMobile } from "./support/isMobile"

describe("advanced-cypress-concepts/intercepting-network-requests: waiting for a request", () => {
  // #region advanced-cypress-concepts/intercepting-network-requests
  describe("User sign-up", () => {
    it("creates a user", () => {
      cy.intercept("POST", "/users").as("signup")

      cy.visit("/signup")
      cy.get("[data-test='signup-username']").type("PainterJoy90")
      cy.get("[data-test='signup-submit']").click()

      cy.wait("@signup").its("response.statusCode").should("eq", 201)
    })
  })
  // #endregion
})

describe("advanced-cypress-concepts/intercepting-network-requests: stubbing a response with a fixture", () => {
  // #region advanced-cypress-concepts/intercepting-network-requests
  describe("Public transactions", () => {
    it("shows the transactions from the response", () => {
      cy.intercept("GET", "/transactions/public*", {
        fixture: "public-transactions.json",
      }).as("mockedPublicTransactions")

      cy.visit("/")
      cy.wait("@mockedPublicTransactions")
      cy.contains("Coffee with Ada")
    })
  })
  // #endregion
})

describe("advanced-cypress-concepts/intercepting-network-requests: stubbing an error", () => {
  // #region advanced-cypress-concepts/intercepting-network-requests
  describe("Public transactions", () => {
    it("shows an error message when the server fails", () => {
      cy.intercept("GET", "/transactions/public*", { statusCode: 500 })

      cy.visit("/")
      cy.contains("Something went wrong")
    })
  })
  // #endregion
})

describe("advanced-cypress-concepts/intercepting-network-requests: overriding an intercept", () => {
  // #region advanced-cypress-concepts/intercepting-network-requests
  describe("Public transactions", () => {
    beforeEach(() => {
      cy.intercept("GET", "/transactions/public*").as("publicTransactions")
    })

    it("shows the transactions from the server", () => {
      cy.visit("/")
      cy.wait("@publicTransactions")
      cy.get("[data-test='transaction-list'] li").should("have.length", 3)
    })

    it("shows a message when there are no transactions", () => {
      cy.intercept("GET", "/transactions/public*", {
        body: { results: [] },
      }).as("noTransactions")

      cy.visit("/")
      cy.wait("@noTransactions")
      cy.contains("No transactions")
    })
  })
  // #endregion
})

describe("advanced-cypress-concepts/intercepting-network-requests: changing a response body and headers with req.continue()", () => {
  // #region advanced-cypress-concepts/intercepting-network-requests
  describe("Public transactions", () => {
    it("shows the changed description", () => {
      cy.intercept("GET", "/transactions/public*", (req) => {
        req.continue((res) => {
          res.body.results[0].description = "Coffee with Ada"
          res.headers["x-powered-by"] = "Express"
        })
      }).as("publicTransactions")

      cy.visit("/")
      cy.wait("@publicTransactions")
        .its("response.headers")
        .should("have.property", "x-powered-by", "Express")
      cy.get("[data-test='transaction-list'] li")
        .should("have.length", 3)
        .first()
        .should("contain", "Coffee with Ada")
    })
  })
  // #endregion
})

describe("advanced-cypress-concepts/intercepting-network-requests: aliasing one GraphQL operation", () => {
  // #region advanced-cypress-concepts/intercepting-network-requests
  describe("Bank accounts", () => {
    it("creates a bank account", () => {
      cy.intercept("POST", "/graphql", (req) => {
        if (req.body.operationName === "CreateBankAccount") {
          req.alias = "createBankAccount"
        }
      })

      cy.visit("/bankaccounts")
      cy.get("[data-test='bankaccount-new']").click()
      cy.wait("@createBankAccount")
      cy.contains("Bank account created")
    })
  })
  // #endregion
})

describe("advanced-cypress-concepts/using-data-to-build-dynamic-tests: hard-coded data", () => {
  // #region advanced-cypress-concepts/using-data-to-build-dynamic-tests
  describe("Login", () => {
    it("logs in a user", () => {
      cy.visit("/signin")
      cy.get("[data-test='username']").type("jdoe")
      cy.get("[data-test='password']").type("password123")
      cy.get("[data-test='signin']").click()
      cy.contains("Welcome, jdoe")
    })
  })
  // #endregion
})

describe("advanced-cypress-concepts/using-data-to-build-dynamic-tests: data from a variable", () => {
  // #region advanced-cypress-concepts/using-data-to-build-dynamic-tests
  const users = [
    {
      username: "John",
      password: "password123",
    },
    {
      username: "Jane",
      password: "password123",
    },
  ]

  describe("Login", () => {
    it("logs in the first user", () => {
      cy.visit("/signin")
      cy.get("[data-test='username']").type(users[0].username)
      cy.get("[data-test='password']").type(users[0].password)
      cy.get("[data-test='signin']").click()
      cy.contains(`Welcome, ${users[0].username}`)
    })
  })
  // #endregion
})

describe("advanced-cypress-concepts/using-data-to-build-dynamic-tests: cy.fixture() data inside .then()", () => {
  // #region advanced-cypress-concepts/using-data-to-build-dynamic-tests
  describe("Login", () => {
    it("logs in a user from a fixture", () => {
      cy.visit("/signin")
      cy.fixture("users.json").then((users) => {
        cy.get("[data-test='username']").type(users[0].username)
        cy.get("[data-test='password']").type(users[0].password)
        cy.get("[data-test='signin']").click()
        cy.contains(`Welcome, ${users[0].username}`)
      })
    })
  })
  // #endregion
})

describe("advanced-cypress-concepts/using-data-to-build-dynamic-tests: one test per fixture user in a loop", () => {
  // #region advanced-cypress-concepts/using-data-to-build-dynamic-tests

  describe("Login", () => {
    users.forEach((user) => {
      it(`logs in ${user.username}`, () => {
        cy.visit("/signin")
        cy.get("[data-test='username']").type(user.username)
        cy.get("[data-test='password']").type(user.password)
        cy.get("[data-test='signin']").click()
        cy.contains(`Welcome, ${user.username}`)
      })
    })
  })
  // #endregion
})

describe("advanced-cypress-concepts/using-data-to-build-dynamic-tests: data from cy.database()", () => {
  // #region advanced-cypress-concepts/using-data-to-build-dynamic-tests
  describe("Login", () => {
    it("logs in a user from the database", () => {
      cy.database("find", "users").then((user) => {
        cy.visit("/signin")
        cy.get("[data-test='username']").type(user.username)
        cy.get("[data-test='password']").type("s3cret")
        cy.get("[data-test='signin']").click()
        cy.contains(`Welcome, ${user.username}`)
      })
    })
  })
  // #endregion
})

it("advanced-cypress-concepts/building-the-right-cypress-commands: cy.getBySel()", () => {
  cy.visit("/signup")
  // #region advanced-cypress-concepts/building-the-right-cypress-commands
  cy.getBySel("signup-first-name").type("Bob")
  cy.getBySel("signup-last-name").type("Ross")
  cy.getBySel("signup-username").type("PainterJoy90")
  cy.getBySel("signup-password").type("s3cret")
  cy.getBySel("signup-confirmPassword").type("s3cret")
  // #endregion
  cy.getBySel("signup-confirmPassword").should("have.value", "s3cret")
})

it("advanced-cypress-concepts/important-cypress-methods-you-need-to-know: .invoke() on an intercepted response", () => {
  cy.intercept("GET", "/users").as("users")
  cy.visit("/")
  cy.window().then((win) => win.fetch("/users"))
  // #region advanced-cypress-concepts/important-cypress-methods-you-need-to-know
  cy.wait("@users")
    .its("response.body.results")
    .invoke("slice", 0, 5)
    // #endregion
    .should("have.length", 5)
})

describe("advanced-cypress-concepts/integration-and-api-tests: GET /users with cy.request()", () => {
  // #region advanced-cypress-concepts/integration-and-api-tests
  // cypress/tests/api/api-users.spec.ts

  context("GET /users", () => {
    it("gets a list of users", () => {
      cy.request("GET", "/users").then((response) => {
        expect(response.status).to.eq(200)
        expect(response.body.results).length.to.be.greaterThan(1)
      })
    })
  })
  // #endregion
})

describe("advanced-cypress-concepts/how-to-test-various-browsers-and-viewports: isMobile()", () => {
  it("is true on a mobile viewport", { viewportWidth: 375 }, () => {
    expect(isMobile()).to.eq(true)
  })

  it("is false on a desktop viewport", () => {
    expect(isMobile()).to.eq(false)
  })
})

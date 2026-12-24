import coursesJson from "../../data/courses.json"
import rweJson from "../../data/real-world-examples.json"

describe("SEO titles and descriptions", function () {
  it("renders canonical, Open Graph, and Twitter tags for the page", function () {
    cy.visit("/cypress-fundamentals/command-chaining")

    const { title, description } = coursesJson[
      "cypress-fundamentals"
    ].lessons.find(({ slug }) => slug === "command-chaining")
    const url = "https://learn.cypress.io/cypress-fundamentals/command-chaining"
    const image = "https://learn.cypress.io/images/social/twitter-card.jpg"

    cy.get('head link[rel="canonical"]').should("have.attr", "href", url)
    cy.get('head link[rel="alternate"][type="text/markdown"]').should(
      "have.attr",
      "href",
      `${url}.md`
    )

    const tags = {
      'property="og:url"': url,
      'property="og:title"': title,
      'property="og:description"': description,
      'property="og:image"': image,
      'name="twitter:title"': title,
      'name="twitter:description"': description,
      'name="twitter:image"': image,
    }
    Object.entries(tags).forEach(([tag, content]) => {
      cy.get(`head meta[${tag}]`)
        .should("have.length", 1)
        .and("have.attr", "content", content)
    })
  })

  it("The homepage has the correct meta title and description", function () {
    cy.visit("/")

    cy.title().should(
      "eq",
      "Learn E2E Testing from the Experts | Cypress Testing Tools"
    )

    cy.get('head meta[name="description"]').should(
      "have.attr",
      "content",
      "Real World Testing with Cypress is a four-course curriculum that teaches everything you need to know about testing modern web applications and E2E testing with Cypress"
    )
  })

  it("The course pages have the correct meta title and description", function () {
    cy.visit("/cypress-fundamentals")

    const title = coursesJson["cypress-fundamentals"].title
    const description = coursesJson["cypress-fundamentals"].description

    cy.title().should("eq", `${title} | Cypress Testing Tools`)

    cy.get('head meta[name="description"]').should(
      "have.attr",
      "content",
      `${description}`
    )
  })

  it("The lesson pages have the correct meta title and description", function () {
    cy.visit("/testing-foundations/testing-is-a-mindset")

    const title = coursesJson["testing-foundations"].lessons[0].title
    const description =
      coursesJson["testing-foundations"].lessons[0].description

    cy.title().should("eq", `${title} | Cypress Testing Tools`)

    cy.get('head meta[name="description"]').should(
      "have.attr",
      "content",
      `${description}`
    )
  })

  it("The Real World Example page has the correct meta title and description", function () {
    cy.visit("/real-world-examples")

    cy.title().should("eq", "Real World Examples | Cypress Testing Tools")

    cy.get('head meta[name="description"]').should(
      "have.attr",
      "content",
      "Testing method examples from a payment application that demonstrate real-world usage of Cypress testing methods, patterns, and workflows."
    )
  })

  it("The real world example pages have the correct meta title and description", function () {
    cy.visit("/real-world-examples/unauthenticated-users")

    const title = rweJson["authentication"].lessons[1].title
    const description = rweJson["authentication"].lessons[1].description

    cy.title().should("eq", `${title} | Cypress Testing Tools`)

    cy.get('head meta[name="description"]').should(
      "have.attr",
      "content",
      `${description}`
    )
  })
})

export {}

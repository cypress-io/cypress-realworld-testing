const lesson =
  "/testing-your-first-application/how-to-test-forms-and-custom-cypress-commands"
const otherLesson =
  "/testing-your-first-application/installing-cypress-and-writing-your-first-test"

const tab = (name: string) => cy.contains('[role="tab"]:visible', name)

const expectLanguage = (lang: "ts" | "js") => {
  const other = lang === "ts" ? "js" : "ts"
  cy.get(`[data-code-lang-panel="${lang}"]`)
    .should("have.length.greaterThan", 1)
    .each(($panel) => cy.wrap($panel).should("be.visible"))
  cy.get(`[data-code-lang-panel="${other}"]`).each(($panel) =>
    cy.wrap($panel).should("not.be.visible")
  )
  cy.get(`[data-code-lang-tab="${lang}"]`).each(($tab) =>
    cy.wrap($tab).should("have.attr", "aria-selected", "true")
  )
  cy.get(`[data-code-lang-tab="${other}"]`).each(($tab) =>
    cy.wrap($tab).should("have.attr", "aria-selected", "false")
  )
}

const stubFullStory = (win) => {
  win.FS = cy.stub().as("FS")
  cy.stub(win.navigator.clipboard, "writeText").as("writeText").resolves()
}

const tabEvents = () =>
  cy
    .get("@FS")
    .invoke("getCalls")
    .then((calls) =>
      calls
        .filter(({ args }) => args[1]?.name === "Tab Selected")
        .map(({ args }) => args[1].properties)
    )

describe("TypeScript and JavaScript tabs", () => {
  it("shows TypeScript first", () => {
    cy.visit(lesson)
    cy.get('[role="tablist"]')
      .first()
      .find('[role="tab"]')
      .then(($tabs) => $tabs.toArray().map((el) => el.textContent))
      .should("deep.equal", ["TypeScript", "JavaScript"])
    expectLanguage("ts")
  })

  it("switches every sample, and remembers it on other pages and after a reload", () => {
    cy.visit(lesson, { onBeforeLoad: stubFullStory })
    tab("JavaScript").click()
    expectLanguage("js")
    tabEvents().should("deep.equal", [{ groupId: "cypress-lang", value: "js" }])

    // A client-side navigation, then full page loads.
    cy.get(`a[href="${otherLesson}"]`).first().click({ force: true })
    cy.location("pathname").should("eq", otherLesson)
    expectLanguage("js")
    tabEvents().should("have.length", 1)

    cy.reload()
    expectLanguage("js")
    cy.visit(lesson, { onBeforeLoad: stubFullStory })
    expectLanguage("js")
    tabEvents().should("be.empty")
  })

  it("copies the version on screen", () => {
    cy.visit(lesson, { onBeforeLoad: stubFullStory })
    const copy = (lang: "ts" | "js") => {
      cy.get(`[data-code-lang-panel="${lang}"] pre`)
        .first()
        .parent()
        .trigger("mouseover")
      cy.get('[aria-label="Copy code"]').click()
      cy.get("@FS").should("have.been.calledWithMatch", "trackEvent", {
        name: "Code Block Copied",
        properties: { language: lang, pagePath: lesson },
      })
      cy.get(`[data-code-lang-panel="${lang}"] pre`)
        .first()
        .parent()
        .trigger("mouseout")
    }

    copy("ts")
    cy.get("@writeText")
      .its("lastCall.args.0")
      .should("contain", "declare global")
      .and("not.contain", "commands.js")

    tab("JavaScript").click()
    copy("js")
    cy.get("@writeText")
      .its("lastCall.args.0")
      .should("contain", "// cypress/support/commands.js")
      .and("not.contain", "declare global")
  })

  it("works from the keyboard", () => {
    cy.visit(lesson, { onBeforeLoad: stubFullStory })
    tab("TypeScript").focus()
    cy.press(Cypress.Keyboard.Keys.RIGHT)
    cy.focused().should("have.text", "JavaScript")
    expectLanguage("js")
    cy.press(Cypress.Keyboard.Keys.RIGHT)
    cy.focused().should("have.text", "TypeScript")
    expectLanguage("ts")
    // Selecting the tab that's already selected isn't a change.
    tab("TypeScript").click()
    tabEvents().should("deep.equal", [
      { groupId: "cypress-lang", value: "js" },
      { groupId: "cypress-lang", value: "ts" },
    ])
  })

  it("keeps the tabs in place on a phone when the samples above change height", () => {
    cy.viewport(375, 667)
    cy.visit(lesson)
    cy.get('[role="tablist"]')
      .last()
      .scrollIntoView({ offset: { top: -200, left: 0 } })
    cy.get('[role="tablist"]')
      .last()
      .then(($tabs) => {
        const { top } = $tabs[0].getBoundingClientRect()
        cy.wrap($tabs).contains("JavaScript").click({ scrollBehavior: false })
        cy.get("html").should("have.attr", "data-code-lang", "js")
        cy.wrap($tabs).should(($el) => {
          expect($el[0].getBoundingClientRect().top).to.be.closeTo(top, 1)
        })
      })
    cy.document().then(({ documentElement }) => {
      expect(documentElement.scrollWidth).to.be.at.most(375)
    })
  })
})

export {}

import { COLOR_MODE_STORAGE_KEY } from "../../utils/colorMode"
import { isMobile, setSystemColorScheme } from "../support/utils"

describe("Color mode", () => {
  const PAGE = "/"

  const html = () => cy.get("html")

  const expectMode = (mode: "light" | "dark") => {
    html()
      .should("have.attr", "data-theme", mode)
      .and("have.css", "color-scheme", mode)
  }

  const visit = (savedTheme?: "light" | "dark") => {
    cy.visit(PAGE, {
      onBeforeLoad(win) {
        if (savedTheme)
          win.localStorage.setItem(COLOR_MODE_STORAGE_KEY, savedTheme)
        else win.localStorage.removeItem(COLOR_MODE_STORAGE_KEY)
      },
    })
  }

  // Both headers stay in the DOM. On a phone the switch is in the menu.
  const colorModeSwitch = () => {
    if (isMobile()) cy.getBySel("mobile-menu-button").click()
    return cy.get("[data-test=color-mode-switch]:visible")
  }

  afterEach(() => setSystemColorScheme())

  it("matches a dark system setting when nothing is saved", () => {
    setSystemColorScheme("dark")
    visit()
    expectMode("dark")
    colorModeSwitch().should("have.attr", "aria-label", "Switch to light mode")
  })

  it("matches a light system setting when nothing is saved", () => {
    setSystemColorScheme("light")
    visit()
    expectMode("light")
    colorModeSwitch().should("have.attr", "aria-label", "Switch to dark mode")
  })

  it("follows the system setting when it changes on an open page", () => {
    setSystemColorScheme("light")
    visit()
    expectMode("light")
    setSystemColorScheme("dark")
    expectMode("dark")
    colorModeSwitch().should("have.attr", "aria-label", "Switch to light mode")
  })

  it("keeps a saved choice over the system setting", () => {
    let systemChanges = 0
    setSystemColorScheme("dark")
    visit("light")
    expectMode("light")
    // The page's own listener runs first, so each counted change has already
    // reached it. Waiting for each one also keeps the browser from merging
    // the two changes into none.
    cy.window().then((win) => {
      win
        .matchMedia("(prefers-color-scheme: dark)")
        .addEventListener("change", () => systemChanges++)
    })
    setSystemColorScheme("light")
    cy.wrap(null).should(() => expect(systemChanges).to.eq(1))
    expectMode("light")
    setSystemColorScheme("dark")
    cy.wrap(null).should(() => expect(systemChanges).to.eq(2))
    expectMode("light")
  })

  it("saves the switch's choice and keeps it across a reload", () => {
    setSystemColorScheme("dark")
    visit()
    colorModeSwitch()
      .should("have.attr", "aria-label", "Switch to light mode")
      .click()
    expectMode("light")
    cy.window()
      .its("localStorage")
      .invoke("getItem", COLOR_MODE_STORAGE_KEY)
      .should("eq", "light")

    cy.reload()
    expectMode("light")
    colorModeSwitch().should("have.attr", "aria-label", "Switch to dark mode")
  })
})

export {}

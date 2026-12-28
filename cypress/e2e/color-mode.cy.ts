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

  // The page's own listener runs first, so each counted change has already
  // reached it. Waiting for each one also keeps the browser from merging two
  // quick changes into none.
  const watchSystemSetting = () => {
    let changes = 0
    let expected = 0
    cy.window().then((win) => {
      win
        .matchMedia("(prefers-color-scheme: dark)")
        .addEventListener("change", () => changes++)
    })
    return (scheme: "light" | "dark") => {
      const target = ++expected
      setSystemColorScheme(scheme)
      cy.wrap(null).should(() => expect(changes).to.eq(target))
    }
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
    setSystemColorScheme("dark")
    visit("light")
    expectMode("light")
    const changeSystemTo = watchSystemSetting()
    changeSystemTo("light")
    expectMode("light")
    changeSystemTo("dark")
    expectMode("light")
  })

  it("keeps the switch's choice on the page when storage is blocked", () => {
    setSystemColorScheme("dark")
    cy.visit(PAGE, {
      onBeforeLoad(win) {
        const blocked = new win.DOMException(
          "Storage is blocked",
          "SecurityError"
        )
        cy.stub(win.Storage.prototype, "getItem")
          .callThrough()
          .withArgs(COLOR_MODE_STORAGE_KEY)
          .throws(blocked)
        cy.stub(win.Storage.prototype, "setItem")
          .callThrough()
          .withArgs(COLOR_MODE_STORAGE_KEY)
          .throws(blocked)
      },
    })
    expectMode("dark")
    colorModeSwitch().click()
    expectMode("light")

    const changeSystemTo = watchSystemSetting()
    changeSystemTo("light")
    changeSystemTo("dark")
    expectMode("light")

    cy.window().then((win) => {
      win.dispatchEvent(new Event("beforeprint"))
      win.dispatchEvent(new Event("afterprint"))
    })
    expectMode("light")
  })

  it("loads both versions of the logo, so printing from dark mode shows it", () => {
    setSystemColorScheme("dark")
    visit()
    cy.get("img").should(($imgs) => {
      const light = $imgs
        .toArray()
        .filter(
          (img: HTMLImageElement) =>
            img.currentSrc.includes("/images/logo/logo.svg") &&
            img.complete &&
            img.naturalWidth > 1
        )
      expect(light, "light logos loaded").to.have.length.greaterThan(0)
    })
    // Printing doesn't wait for images, so the logo has to be there the
    // moment the page turns light.
    cy.window().then((win) => {
      win.dispatchEvent(new win.Event("beforeprint"))
      const shown = [...win.document.querySelectorAll("img")].filter(
        (img) =>
          img.getBoundingClientRect().width > 0 &&
          img.currentSrc.includes("/images/logo/")
      )
      win.dispatchEvent(new win.Event("afterprint"))
      expect(shown, "logos shown while printing").to.have.length.greaterThan(0)
      for (const img of shown) expect(img.naturalWidth).to.be.greaterThan(1)
    })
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

describe("Home page icons in each color mode", () => {
  const expectIcons = (mode: "light" | "dark") => {
    setSystemColorScheme(mode)
    cy.visit("/")
    // next/image loads an image only once it's near the viewport.
    cy.scrollTo("bottom", { duration: 1000 })
    cy.get("img:visible").should(($imgs) => {
      const icons = $imgs
        .toArray()
        .map((img) => (img as HTMLImageElement).currentSrc)
        .filter((src) =>
          /course-icons\/(testing-foundations|book-icon)/.test(src)
        )
      expect(icons, "icons on the page").to.have.length.greaterThan(1)
      for (const src of icons) {
        if (mode === "dark") expect(src).to.include("-dark.svg")
        else expect(src).not.to.include("-dark.svg")
      }
    })
  }

  afterEach(() => setSystemColorScheme())

  it("shows the dark versions of the outlined icons in dark mode", () => {
    expectIcons("dark")
  })

  it("shows the original icons in light mode", () => {
    expectIcons("light")
  })
})

describe("Checkboxes in each color mode", () => {
  const checkMarkColor = (mode: "light" | "dark", color: string) => {
    setSystemColorScheme(mode)
    cy.visit("/testing-foundations/testing-is-a-mindset")
    cy.get("#answer-1").click().should("be.checked")
    cy.get("#skip-challenge").check()
    cy.get("#answer-1, #skip-challenge").each(($box) => {
      expect(getComputedStyle($box[0]).backgroundImage).to.contain(color)
    })
  }

  afterEach(() => setSystemColorScheme())

  // A white check on the light dark-mode fills is too faint to see.
  it("draws the check mark in the page color in dark mode", () => {
    checkMarkColor("dark", "fill='%231b1e2e'")
  })

  it("draws the check mark in white in light mode", () => {
    checkMarkColor("light", "fill='white'")
  })
})

export {}

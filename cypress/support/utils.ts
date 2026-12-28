export const isMobile = () => {
  return (
    Cypress.config("viewportWidth") <
    Cypress.expose("mobileViewportWidthBreakpoint")
  )
}

/**
 * Emulates the operating system's light or dark setting through the Chrome
 * DevTools Protocol, so the page sees a real `prefers-color-scheme` and its
 * change events. With no `scheme`, it clears the emulation. It runs inside
 * `cy.then` so it happens in command order. Chromium browsers only.
 */
export const setSystemColorScheme = (scheme?: "light" | "dark") =>
  cy.then(() =>
    Cypress.automation("remote:debugger:protocol", {
      command: "Emulation.setEmulatedMedia",
      params: {
        features: scheme
          ? [{ name: "prefers-color-scheme", value: scheme }]
          : [],
      },
    })
  )

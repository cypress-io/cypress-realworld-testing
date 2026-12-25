// #region advanced-cypress-concepts/how-to-test-various-browsers-and-viewports
export const isMobile = () => {
  return (
    Cypress.config("viewportWidth") <
    Cypress.expose("mobileViewportWidthBreakpoint")
  )
}
// #endregion

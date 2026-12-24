import { defineConfig } from "cypress"
import { startApp } from "./app/server.mjs"

export default defineConfig({
  defaultBrowser: "chrome",
  expose: {
    mobileViewportWidthBreakpoint: 414,
  },
  e2e: {
    specPattern: "cypress/lessons/*.cy.ts",
    supportFile: "cypress/lessons/support/e2e.ts",
    fixturesFolder: "cypress/lessons/fixtures",
    async setupNodeEvents(on, config) {
      config.baseUrl = await startApp()
      return config
    },
  },
})

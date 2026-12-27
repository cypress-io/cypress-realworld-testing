export type ColorMode = "light" | "dark"

// The same key docs.cypress.io saves its switch under, so the two sites read
// alike in devtools and in tests.
export const COLOR_MODE_STORAGE_KEY = "theme"

const DARK_QUERY = "(prefers-color-scheme: dark)"
const CHANGE_EVENT = "colormodechange"

/**
 * Runs in the <head>, before the first paint, so the page never flashes the
 * other mode. A saved choice wins; without one, the page follows the system
 * setting, including changes made while it's open. `color-scheme` makes
 * scrollbars and form fields match. Printing always uses light mode, for dark
 * text on white paper.
 */
export const colorModeScript = `(function () {
  var root = document.documentElement
  var query = window.matchMedia && window.matchMedia("${DARK_QUERY}")
  var saved = function () {
    try {
      var mode = localStorage.getItem("${COLOR_MODE_STORAGE_KEY}")
      return mode === "light" || mode === "dark" ? mode : null
    } catch (e) {
      return null
    }
  }
  var apply = function () {
    var mode = saved() || (query && query.matches ? "dark" : "light")
    root.dataset.theme = mode
    root.style.colorScheme = mode
    window.dispatchEvent(new Event("${CHANGE_EVENT}"))
  }
  apply()
  window.addEventListener("beforeprint", function () {
    root.dataset.theme = "light"
    root.style.colorScheme = "light"
  })
  window.addEventListener("afterprint", apply)
  if (query) {
    var onChange = function () {
      if (!saved()) apply()
    }
    if (query.addEventListener) query.addEventListener("change", onChange)
    else if (query.addListener) query.addListener(onChange)
  }
})()`

export const getColorMode = (): ColorMode =>
  document.documentElement.dataset.theme === "dark" ? "dark" : "light"

/** Switches the page and remembers the choice over the system setting. */
export const setColorMode = (mode: ColorMode): void => {
  const root = document.documentElement
  root.dataset.theme = mode
  root.style.colorScheme = mode
  try {
    window.localStorage.setItem(COLOR_MODE_STORAGE_KEY, mode)
  } catch {} // Storage can be blocked. The choice still applies to this page.
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

/** Calls back on every change, from the switch or the system. Returns a function that stops it. */
export const onColorModeChange = (callback: () => void): (() => void) => {
  window.addEventListener(CHANGE_EVENT, callback)
  return () => window.removeEventListener(CHANGE_EVENT, callback)
}

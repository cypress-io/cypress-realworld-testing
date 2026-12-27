export type CodeLang = "ts" | "js"

export const CODE_LANG_STORAGE_KEY = "codeLang"

const CHANGE_EVENT = "codelangchange"

/**
 * Runs in the <head>, so the page's first paint already shows the saved
 * language. styles/global.css picks the visible version from `data-code-lang`
 * on <html>. Without the attribute (JavaScript is off) it shows TypeScript and
 * hides the tabs, which couldn't do anything.
 */
export const codeLangScript = `(function () {
  var lang
  try { lang = localStorage.getItem("${CODE_LANG_STORAGE_KEY}") } catch (e) {}
  document.documentElement.dataset.codeLang = lang === "js" ? "js" : "ts"
})()`

export const getCodeLang = (): CodeLang =>
  document.documentElement.dataset.codeLang === "js" ? "js" : "ts"

/** Switches every sample on the page and remembers the choice. */
export const setCodeLang = (lang: CodeLang): void => {
  document.documentElement.dataset.codeLang = lang
  try {
    window.localStorage.setItem(CODE_LANG_STORAGE_KEY, lang)
  } catch {} // Storage can be blocked. The choice still applies to this page.
  window.dispatchEvent(new Event(CHANGE_EVENT))
}

/** Calls back on every change. Returns a function that stops it. */
export const onCodeLangChange = (callback: () => void): (() => void) => {
  window.addEventListener(CHANGE_EVENT, callback)
  return () => window.removeEventListener(CHANGE_EVENT, callback)
}

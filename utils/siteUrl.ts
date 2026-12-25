export const SITE_URL = "https://learn.cypress.io"

export const pageUrl = (path: string) => `${SITE_URL}${path}`

/** The path of a page's Markdown copy: `/a/b` is at `/a/b.md`, and home is at `/index.md`. */
export const markdownPath = (path: string) =>
  path === "/" ? "/index.md" : `${path}.md`

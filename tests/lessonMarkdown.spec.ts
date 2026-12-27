import { expect } from "chai"
import fs from "fs"
import path from "path"
import {
  mdxToMarkdown,
  renderCourse,
  renderHome,
  renderLesson,
  renderLlmsTxt,
  renderRealWorldExamples,
} from "../utils/lessonMarkdown"
import { allLessons, courses } from "../utils/sitePages"
import { markdownPath, pageUrl } from "../utils/siteUrl"
import {
  allContentFilePaths,
  allRealWorldExamplesFilePaths,
} from "../utils/mdxUtils"

const readLesson = (sourcePath: string) =>
  fs.readFileSync(path.join(__dirname, "..", sourcePath), "utf8")

const withoutCode = (markdown: string) =>
  markdown
    .replace(/^(?:> )?(`{3,})[\s\S]*?^(?:> )?\1$/gm, "")
    .replace(/`[^`\n]+`/g, "")

describe("mdxToMarkdown", () => {
  it("turns apiLink into a link", () => {
    expect(
      mdxToMarkdown('Use <apiLink apiName="get" displayName="cy.get()" />.', "")
    ).to.equal("Use [cy.get()](https://on.cypress.io/get).")
  })

  it("turns YouTube into a link with the video's title", () => {
    expect(
      mdxToMarkdown('<YouTube\n  id="abc"\n  title="A video"\n/>', "")
    ).to.equal("[Video: A video](https://www.youtube.com/watch?v=abc)")
    expect(mdxToMarkdown('<YouTube id="lLk_oPeUcNQ" />', "")).to.equal(
      "[Video: Testing your first application - Lesson 05 - How to test user journeys](https://www.youtube.com/watch?v=lLk_oPeUcNQ)"
    )
  })

  it("throws when a tag is missing something the Markdown needs", () => {
    expect(() => mdxToMarkdown('<YouTube id="unknown" />', "")).to.throw(
      "Missing title"
    )
  })

  it("keeps the contents of a Disclosure under its label", () => {
    expect(
      mdxToMarkdown("<Disclosure>\n\nAn answer\n\n</Disclosure>\n\nNext", "")
    ).to.equal("**Practice Answer**\n\nAn answer\n\nNext")
    expect(
      mdxToMarkdown('<Disclosure text="Code">\n\nA\n\n</Disclosure>', "")
    ).to.equal("**Code**\n\nA")
  })

  it("turns an admonition into a blockquote, including its code", () => {
    expect(
      mdxToMarkdown(":::tip\nRun this:\n\n```bash\nls\n```\n\n:::\n\nNext", "")
    ).to.equal("> **Tip**\n>\n> Run this:\n>\n> ```bash\n> ls\n> ```\n\nNext")
  })

  it("makes links and images absolute", () => {
    expect(mdxToMarkdown("[a](/b) ![c](/d.png) [e](#f)", "/g")).to.equal(
      "[a](https://learn.cypress.io/b) ![c](https://learn.cypress.io/d.png) [e](https://learn.cypress.io/g#f)"
    )
  })

  it("leaves code alone", () => {
    const code =
      'The `<dt>` and `[a](/b)`:\n\n```jsx\n<YouTube id="a" />\n[a](/b)\n```'
    expect(mdxToMarkdown(code, "")).to.equal(code)
  })
})

describe("TypeScript samples", () => {
  it("are in the Markdown once, without the JavaScript version", () => {
    const code = "```ts\n// home.cy.ts\nconst id: string = getId()\n```"
    expect(mdxToMarkdown(code, "")).to.equal(code)
  })

  it("don't show the tsOnly marker", () => {
    expect(mdxToMarkdown("```ts tsOnly\nenum A {}\n```", "")).to.equal(
      "```ts\nenum A {}\n```"
    )
  })
})

describe("Markdown pages", () => {
  it("has an entry in data/ for every lesson file", () => {
    expect(allLessons.map(({ sourcePath }) => sourcePath)).to.have.members([
      ...allContentFilePaths.map((file) => `content/courses/${file}`),
      ...allRealWorldExamplesFilePaths.map(
        (file) => `content/real-world-examples/${file}`
      ),
    ])
  })

  allLessons.forEach((lesson) => {
    it(`${lesson.path} has no leftover MDX or relative links`, () => {
      const source = readLesson(lesson.sourcePath)
      const markdown = renderLesson(lesson, source)
      const text = withoutCode(markdown)

      expect(text).not.to.match(/<\/?[A-Za-z]/)
      expect(text).not.to.include(":::")
      expect(text).not.to.match(/\]\([/#]/)
      expect(markdown).to.include(`url: "${pageUrl(lesson.path)}"`)
      expect(markdown.match(/^(> )?```/gm)?.length).to.equal(
        source.match(/^```/gm)?.length
      )
    })
  })

  it("links to every lesson from its course or the examples page", () => {
    const pages = [...courses.map(renderCourse), renderRealWorldExamples()]
    allLessons.forEach(({ path }) => {
      expect(pages.join("")).to.include(`(${pageUrl(markdownPath(path))})`)
    })
    courses.forEach(({ path }) => {
      expect(renderHome()).to.include(`(${pageUrl(markdownPath(path))})`)
    })
  })
})

describe("llms.txt", () => {
  it("lists every lesson once, in order, with its description", () => {
    const links = Array.from(
      renderLlmsTxt().matchAll(/^- \[(.+?)\]\((.+?)\): (.+)$/gm)
    ).map(([, title, url, description]) => ({ title, url, description }))

    expect(links).to.deep.equal(
      allLessons.map(({ title, path, description }) => ({
        title,
        url: pageUrl(markdownPath(path)),
        description,
      }))
    )
  })

  it("starts with a title and a summary, and links to the docs", () => {
    expect(renderLlmsTxt()).to.match(/^# .+\n\n> .+\n/)
    expect(renderLlmsTxt()).to.include("https://docs.cypress.io/llms.txt")
  })

  it("leaves out retired pages", () => {
    expect(renderLlmsTxt()).not.to.include("/tutorials")
  })
})

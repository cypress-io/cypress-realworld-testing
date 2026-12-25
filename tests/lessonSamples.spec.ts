import { expect } from "chai"
import fs from "fs"
import glob from "glob"

const read = (file: string) => fs.readFileSync(file, "utf8")

// Prettier wraps a sample differently once it's nested inside a test, so
// spacing and comments don't count. Spacing inside strings does.
const normalize = (code: string) =>
  code.replace(
    /("[^"\n]*"|'[^'\n]*'|`[^`]*`)|\/\/.*|\s+/g,
    (_match, text) => text ?? ""
  )

const lessonSamples = (lesson: string) =>
  Array.from(
    read(`content/courses/${lesson}.mdx`).matchAll(
      /^```(?:js|ts)\n([\s\S]*?)^```/gm
    ),
    ([, code]) => normalize(code)
  )

const files = glob.sync("cypress/lessons/{*.cy.ts,support/*.ts}")

describe("lesson samples", () => {
  files.forEach((file) => {
    const source = read(file)
    const regions = Array.from(
      source.matchAll(
        /\/\/ #region (\S+)\n((?:(?!\/\/ #region)[\s\S])*?)\/\/ #endregion/g
      ),
      ([, lesson, code]) => ({ lesson, code })
    )

    it(`${file} closes every region`, () => {
      const markers = source.match(/\/\/ #region/g) ?? []
      expect(regions).to.have.length(markers.length)
    })

    regions.forEach(({ lesson, code }, index) => {
      it(`${file} sample ${index + 1} is in ${lesson}`, () => {
        const sample = normalize(code)
        expect(sample).not.to.equal("")
        expect(
          lessonSamples(lesson).some((block) => block.includes(sample)),
          `${lesson}.mdx no longer has this code. Update the lesson or the test so they match:\n${code}`
        ).to.equal(true)
      })
    })
  })

  it("has a region for every lesson named in a test", () => {
    const sources = files.map(read).join("\n")
    const named = sources.match(/(?<=^(?:it|describe)\(\s*["`])[\w/-]+/gm)

    expect(named).not.to.equal(null)
    named.forEach((lesson) =>
      expect(sources).to.include(`// #region ${lesson}\n`)
    )
  })
})

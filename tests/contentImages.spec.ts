import { expect } from "chai"
import fs from "fs"
import glob from "glob"

const CODE = /^(`{3,})[^\n]*\n[\s\S]*?^\1`*[ \t]*$|`[^`\n]+`/gm
const IMAGE = /!\[[^\]]*\]\(\s*<?([^\s)>]+)|<img\s[^>]*?src=["']([^"']+)["']/g

const getImages = (mdx: string): string[] =>
  Array.from(mdx.replace(CODE, "").matchAll(IMAGE), ([, markdown, html]) =>
    decodeURI(markdown || html)
  )

describe("images in content/", () => {
  // Compared as a list because fs.existsSync() ignores case on macOS, and the
  // host doesn't.
  const publicFiles = new Set(
    glob.sync("**/*", { cwd: "public", nodir: true }).map((file) => `/${file}`)
  )
  const images = glob.sync("content/**/*.{md,mdx}").flatMap((file) =>
    getImages(fs.readFileSync(file, "utf8")).map((src) => ({
      file,
      src,
    }))
  )

  it("finds Markdown and HTML images, and skips code examples", () => {
    const mdx = [
      "![a](/images/a.png)",
      '![b](/images/b%201.png "A title")',
      '<img alt="c" src="/images/c.png" />',
      "`![d](/images/d.png)`",
      "```md\n![e](/images/e.png)\n```",
    ].join("\n\n")

    expect(getImages(mdx)).to.deep.equal([
      "/images/a.png",
      "/images/b 1.png",
      "/images/c.png",
    ])
    expect(images).to.not.be.empty
  })

  it("all point to a file in public/", () => {
    const missing = images
      .filter(({ src }) => !/^https?:/.test(src) && !publicFiles.has(src))
      .map(({ file, src }) => `${file}: ${src}`)

    expect(missing, "missing images").to.deep.equal([])
  })
})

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

  it("all point to a file in public/", () => {
    const missing = images
      .filter(({ src }) => !/^https?:/.test(src) && !publicFiles.has(src))
      .map(({ file, src }) => `${file}: ${src}`)

    expect(images).to.not.be.empty
    expect(missing, "missing images").to.deep.equal([])
  })
})

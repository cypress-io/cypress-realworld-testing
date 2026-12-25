import { expect } from "chai"
import fs from "fs"
import path from "path"
import videos from "../data/videos.json"
import {
  allLessons,
  courses,
  HOME_PAGE,
  REAL_WORLD_EXAMPLES_PAGE,
} from "../utils/sitePages"
import {
  courseJsonLd,
  getVideoIds,
  lessonJsonLd,
} from "../utils/structuredData"

const pages = [HOME_PAGE, REAL_WORLD_EXAMPLES_PAGE, ...courses, ...allLessons]

const COURSE = {
  type: "Course" as const,
  path: "/a-course",
  title: "A course",
  description: "What the course covers",
}
const LESSON = {
  path: "/a-course/a-lesson",
  title: "A lesson",
  description: "What it teaches",
}

describe("page titles and descriptions", () => {
  it("are different on every page, because each page's canonical and social tags use them", () => {
    const paths = pages.map((page) => page.path)
    const titles = pages.map((page) => page.title)
    const descriptions = pages.map((page) => page.description)

    expect(new Set(paths).size).to.equal(pages.length)
    expect(new Set(titles).size).to.equal(pages.length)
    expect(new Set(descriptions).size).to.equal(pages.length)
  })
})

describe("data/videos.json", () => {
  it("has every video used in a lesson, with a description and duration", () => {
    allLessons.forEach(({ sourcePath }) => {
      const mdx = fs.readFileSync(
        path.join(__dirname, "..", sourcePath),
        "utf8"
      )
      getVideoIds(mdx).forEach((id) => {
        expect(videos, sourcePath).to.have.property(id)
        expect(videos[id].description, id).to.be.a("string").that.is.not.empty
        expect(videos[id].duration, id).to.match(/^PT(\d+H)?(\d+M)?(\d+S)?$/)
      })
    })
  })
})

describe("getVideoIds", () => {
  it("finds the id wherever it is in the tag", () => {
    expect(
      getVideoIds('<YouTube id="a" />\n\n<YouTube\n  title="B"\n  id="b"\n/>')
    ).to.deep.equal(["a", "b"])
  })
})

describe("courseJsonLd", () => {
  it("describes the course and lists its lessons in order", () => {
    const course = courseJsonLd(courses[0]) as any

    expect(course["@type"]).to.equal("Course")
    expect(course.name).to.equal(courses[0].title)
    expect(course.provider.name).to.equal("Cypress")
    expect(course.hasPart.map(({ name }) => name)).to.deep.equal(
      courses[0].lessons.map(({ title }) => title)
    )
  })
})

describe("lessonJsonLd", () => {
  it("matches the lesson and its breadcrumbs", () => {
    const [resource, breadcrumbs] = lessonJsonLd({
      lesson: LESSON,
      parent: COURSE,
    })["@graph"] as any[]

    expect(resource).to.include({
      "@type": "LearningResource",
      name: "A lesson",
      description: "What it teaches",
      url: "https://learn.cypress.io/a-course/a-lesson",
    })
    expect(resource.isPartOf).to.deep.include({
      "@type": "Course",
      name: "A course",
      description: "What the course covers",
    })
    expect(resource.isPartOf.provider.name).to.equal("Cypress")
    expect(resource).not.to.have.property("video")
    expect(
      breadcrumbs.itemListElement.map(({ position, name, item }) => [
        position,
        name,
        item,
      ])
    ).to.deep.equal([
      [1, "Home", "https://learn.cypress.io/"],
      [2, "A course", "https://learn.cypress.io/a-course"],
      [3, "A lesson", "https://learn.cypress.io/a-course/a-lesson"],
    ])
  })

  it("includes a video only when we know its upload date", () => {
    const [resource] = lessonJsonLd({
      lesson: LESSON,
      parent: COURSE,
      videoIds: ["x0QuiEJUf6s", "unknown"],
    })["@graph"] as any[]

    expect(resource.video).to.have.length(1)
    expect(resource.video[0]).to.include({
      name: videos["x0QuiEJUf6s"].title,
      description: videos["x0QuiEJUf6s"].description,
      uploadDate: "2022-07-21T12:00:00Z",
      duration: "PT18M20S",
    })
  })
})

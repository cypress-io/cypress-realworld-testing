import coursesJson from "../data/courses.json"
import realWorldExamplesJson from "../data/real-world-examples.json"

type Entry = { title: string; description: string; lessons: SiteLesson[] }
type SiteLesson = { title: string; slug: string; description: string }

export type SitePage = {
  path: string
  title: string
  description: string
}

export type LessonPage = SitePage & {
  sectionTitle: string
  /** Relative to the repository root. */
  sourcePath: string
}

export type SiteSection = SitePage & {
  learnFeatures?: string[]
  lessons: LessonPage[]
}

export const HOME_PAGE: SitePage = {
  path: "/",
  title: "Learn E2E Testing from the Experts",
  description:
    "Real World Testing with Cypress is a four-course curriculum that teaches everything you need to know about testing modern web applications and E2E testing with Cypress",
}

export const REAL_WORLD_EXAMPLES_PAGE: SitePage = {
  path: "/real-world-examples",
  title: "Real World Examples",
  description:
    "Testing method examples from a payment application that demonstrate real-world usage of Cypress testing methods, patterns, and workflows.",
}

const toSections = (
  data: Record<string, Entry & { learnFeatures?: string[] }>,
  sourceDirectory: string,
  sectionPath: (key: string) => string
): SiteSection[] =>
  Object.entries(data).map(([key, section]) => ({
    path: sectionPath(key),
    title: section.title,
    description: section.description,
    learnFeatures: section.learnFeatures,
    lessons: section.lessons.map((lesson) => ({
      path: `${sectionPath(key)}/${lesson.slug}`,
      title: lesson.title,
      description: lesson.description,
      sectionTitle: section.title,
      sourcePath: `${sourceDirectory}/${key}/${lesson.slug}.mdx`,
    })),
  }))

export const courses = toSections(
  coursesJson,
  "content/courses",
  (key) => `/${key}`
)

export const realWorldExamples = toSections(
  realWorldExamplesJson,
  "content/real-world-examples",
  // Every section of examples is listed on this one page.
  () => REAL_WORLD_EXAMPLES_PAGE.path
)

export const allLessons = [...courses, ...realWorldExamples].flatMap(
  (section) => section.lessons
)

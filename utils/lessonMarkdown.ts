import videos from "../data/videos.json"
import {
  courses,
  HOME_PAGE,
  LessonPage,
  REAL_WORLD_EXAMPLES_PAGE,
  realWorldExamples,
  SitePage,
  SiteSection,
} from "./sitePages"
import { TS_ONLY } from "./remarkCodeLangTabs"
import { markdownPath, pageUrl } from "./siteUrl"

const getAttribute = (tag: string, name: string): string | undefined =>
  tag.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1]

const getRequiredAttribute = (tag: string, name: string): string => {
  const value = getAttribute(tag, name)
  if (!value) throw new Error(`Missing ${name} in ${tag}`)
  return value
}

/** Replaces text outside code blocks and inline code, where tags are part of the lesson. */
const replaceOutsideCode = (
  markdown: string,
  replace: (text: string) => string
): string =>
  markdown
    .split(/(^(`{3,})[^\n]*\n[\s\S]*?^\2`*[ \t]*$|`[^`\n]+`)/m)
    // The fence is captured on its own too, so each match adds two entries.
    .map((part, i) => (i % 3 === 0 ? replace(part) : i % 3 === 1 ? part : ""))
    .join("")

const convertTags = (text: string): string =>
  text
    .replace(/<apiLink\s[^>]*?\/>/g, (tag) => {
      const name = getRequiredAttribute(tag, "displayName")
      const apiName = getRequiredAttribute(tag, "apiName")
      return `[${name}](https://on.cypress.io/${apiName})`
    })
    .replace(/<YouTube\s[^>]*?\/>/g, (tag) => {
      const id = getRequiredAttribute(tag, "id")
      const title = videos[id]?.title || getRequiredAttribute(tag, "title")
      return `[Video: ${title}](https://www.youtube.com/watch?v=${id})`
    })
    .replace(
      /<Disclosure(\s[^>]*)?>/g,
      (tag) => `**${getAttribute(tag, "text") || "Practice Answer"}**`
    )
    .replace(/<\/Disclosure>\n*/g, "")

const convertLinks = (text: string, path: string): string =>
  text
    .replace(/\]\(\//g, `](${pageUrl("/")}`)
    .replace(/\]\(#/g, `](${pageUrl(path)}#`)

const ADMONITION = /^:::(\w+)[^\n]*\n([\s\S]*?)^:::[ \t]*$/gm

const convertAdmonitions = (markdown: string): string =>
  markdown.replace(ADMONITION, (_, type: string, body: string) =>
    [
      `**${type[0].toUpperCase()}${type.slice(1)}**`,
      "",
      ...body.trim().split("\n"),
    ]
      .map((line) => `> ${line}`.trimEnd())
      .join("\n")
  )

// The site's own marker means nothing to a reader of the Markdown.
const removeTsOnly = (markdown: string): string =>
  markdown.replace(new RegExp(`^(\`{3,}tsx?) ${TS_ONLY}$`, "gm"), "$1")

/** Turns a lesson's MDX into Markdown that reads correctly without the site's components. */
export const mdxToMarkdown = (mdx: string, path: string): string =>
  convertAdmonitions(
    replaceOutsideCode(removeTsOnly(mdx), (text) =>
      convertLinks(convertTags(text), path)
    )
  ).trim()

const frontmatter = (
  page: SitePage,
  extra: Record<string, string> = {}
): string =>
  [
    "---",
    ...Object.entries({
      title: page.title,
      description: page.description,
      url: pageUrl(page.path),
      ...extra,
    }).map(([key, value]) => `${key}: ${JSON.stringify(value)}`),
    "---",
  ].join("\n")

const escapeLinkText = (text: string) => text.replace(/[[\]]/g, "\\$&")

const linkToPage = ({ title, path, description }: SitePage): string =>
  `- [${escapeLinkText(title)}](${pageUrl(
    markdownPath(path)
  )}): ${description.replace(/\s+/g, " ")}`

const linkList = (pages: SitePage[]) => pages.map(linkToPage).join("\n")

const joinBlocks = (blocks: string[]) => `${blocks.join("\n\n")}\n`

export const renderLesson = (lesson: LessonPage, mdx: string): string =>
  joinBlocks([
    frontmatter(lesson, {
      section: lesson.sectionTitle,
      source_path: lesson.sourcePath,
    }),
    mdxToMarkdown(mdx, lesson.path),
  ])

export const renderCourse = (course: SiteSection): string =>
  joinBlocks([
    frontmatter(course),
    `# ${course.title}`,
    course.description,
    "## What You Will Learn",
    course.learnFeatures.map((feature) => `- ${feature}`).join("\n"),
    "## Lessons",
    linkList(course.lessons),
  ])

export const renderRealWorldExamples = (): string =>
  joinBlocks([
    frontmatter(REAL_WORLD_EXAMPLES_PAGE),
    `# ${REAL_WORLD_EXAMPLES_PAGE.title}`,
    REAL_WORLD_EXAMPLES_PAGE.description,
    ...realWorldExamples.flatMap((section) => [
      `## ${section.title}`,
      section.description,
      linkList(section.lessons),
    ]),
  ])

export const renderHome = (): string =>
  joinBlocks([
    frontmatter(HOME_PAGE),
    "# Real World Testing with Cypress",
    `${HOME_PAGE.description}.`,
    "## Courses",
    linkList(courses),
    "## Real World Examples",
    linkList([REAL_WORLD_EXAMPLES_PAGE]),
  ])

/** https://llmstxt.org */
export const renderLlmsTxt = (): string =>
  joinBlocks([
    "# Real World Testing with Cypress",
    "> Free courses from the Cypress team on testing web applications, from writing your first end-to-end test to network requests, custom commands, and continuous integration (CI).",
    "The courses are listed in the order they're meant to be taken, and so are the lessons in each one. Real World Examples walk through the tests for the Cypress Real World App, a payment application.",
    "Every page is also available as Markdown: add `.md` to its URL.",
    "For Cypress commands, configuration, and guides, use the Cypress documentation: https://docs.cypress.io/llms.txt",
    ...courses.flatMap((course) => [
      `## ${course.title}`,
      course.description,
      linkList(course.lessons),
    ]),
    ...realWorldExamples.flatMap((section) => [
      `## Real World Examples: ${section.title}`,
      section.description,
      linkList(section.lessons),
    ]),
  ])

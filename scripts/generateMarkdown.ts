import fs from "fs"
import glob from "glob"
import path from "path"
import {
  renderCourse,
  renderHome,
  renderLesson,
  renderLlmsTxt,
  renderRealWorldExamples,
} from "../utils/lessonMarkdown"
import {
  allLessons,
  courses,
  HOME_PAGE,
  REAL_WORLD_EXAMPLES_PAGE,
} from "../utils/sitePages"
import { markdownPath } from "../utils/siteUrl"

const ROOT = path.join(__dirname, "..")
const PUBLIC = path.join(ROOT, "public")

const files: Record<string, string> = {
  "/llms.txt": renderLlmsTxt(),
  [markdownPath(HOME_PAGE.path)]: renderHome(),
  [markdownPath(REAL_WORLD_EXAMPLES_PAGE.path)]: renderRealWorldExamples(),
}
courses.forEach((course) => {
  files[markdownPath(course.path)] = renderCourse(course)
})
allLessons.forEach((lesson) => {
  const mdx = fs.readFileSync(path.join(ROOT, lesson.sourcePath), "utf8")
  files[markdownPath(lesson.path)] = renderLesson(lesson, mdx)
})

// Every .md file in public is generated, so clear them to drop deleted lessons.
glob.sync("**/*.md", { cwd: PUBLIC, absolute: true }).forEach((file) => {
  fs.unlinkSync(file)
})

Object.entries(files).forEach(([file, contents]) => {
  const target = path.join(PUBLIC, file)
  fs.mkdirSync(path.dirname(target), { recursive: true })
  fs.writeFileSync(target, contents)
})

console.log(`Generated ${Object.keys(files).length} files in public/`)

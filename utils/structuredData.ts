import videos from "../data/videos.json"
import { SitePage, SiteSection } from "./sitePages"
import { pageUrl } from "./siteUrl"

type JsonLd = Record<string, unknown>

const PROVIDER = {
  "@type": "Organization",
  name: "Cypress",
  url: "https://www.cypress.io",
}

export const getVideoIds = (mdx: string): string[] =>
  Array.from(mdx.matchAll(/<YouTube\s[^>]*?id="([^"]+)"/g)).map(([, id]) => id)

// Google requires an upload date, so a video without one is left out.
const videoObjects = (ids: string[]): JsonLd[] =>
  ids
    .filter((id) => videos[id]?.uploadDate)
    .map((id) => ({
      "@type": "VideoObject",
      name: videos[id].title,
      description: videos[id].description,
      // Google wants a time and a time zone, but we only know the day. Noon UTC
      // is still that day almost everywhere.
      uploadDate: `${videos[id].uploadDate}T12:00:00Z`,
      duration: videos[id].duration,
      thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      embedUrl: `https://www.youtube.com/embed/${id}`,
      url: `https://www.youtube.com/watch?v=${id}`,
    }))

const learningResource = (
  lesson: SitePage,
  learningResourceType: string
): JsonLd => ({
  "@type": "LearningResource",
  name: lesson.title,
  description: lesson.description,
  url: pageUrl(lesson.path),
  learningResourceType,
  inLanguage: "en",
})

export const courseJsonLd = (course: SiteSection): JsonLd => ({
  "@context": "https://schema.org",
  "@type": "Course",
  name: course.title,
  description: course.description,
  url: pageUrl(course.path),
  inLanguage: "en",
  provider: PROVIDER,
  teaches: course.learnFeatures,
  hasPart: course.lessons.map((lesson) => learningResource(lesson, "Lesson")),
})

export const lessonJsonLd = ({
  lesson,
  parent,
  videoIds = [],
}: {
  lesson: SitePage
  parent: SitePage & { type: "Course" | "CollectionPage" }
  videoIds?: string[]
}): JsonLd => {
  const video = videoObjects(videoIds)

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        ...learningResource(
          lesson,
          parent.type === "Course" ? "Lesson" : "Example"
        ),
        provider: PROVIDER,
        isPartOf: {
          "@type": parent.type,
          name: parent.title,
          description: parent.description,
          url: pageUrl(parent.path),
          provider: PROVIDER,
        },
        ...(video.length > 0 && { video }),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { name: "Home", path: "/" },
          { name: parent.title, path: parent.path },
          { name: lesson.title, path: lesson.path },
        ].map(({ name, path }, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name,
          item: pageUrl(path),
        })),
      },
    ],
  }
}

import Head from "next/head"
import Link from "next/link"
import Layout from "../components/Layout"
import coursesJson from "../data/courses.json"
import { progressService } from "../machines/progressService"
import { fsLabel } from "../utils/fullstory"

type Props = {
  content: object
  courses: string[]
}

// A missing page has no canonical URL or Markdown copy, so this sets its own
// head instead of using PageMeta.
export default function NotFound({ content, courses }: Props) {
  return (
    <Layout
      content={content}
      courses={courses}
      progressService={progressService}
    >
      <Head>
        <title>Page Not Found | Cypress Testing Tools</title>
        <meta name="robots" content="noindex" />
      </Head>

      <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6 lg:py-32">
        <p className="text-base font-semibold text-link">404</p>
        <h1
          data-test="not-found-heading"
          className="mt-4 text-4xl font-bold tracking-tight text-ink sm:text-5xl"
        >
          Page not found
        </h1>
        <p className="mt-6 text-lg text-quiet">
          The page you’re looking for doesn’t exist or has moved. Pick up where
          you left off from the home page, or search the lessons.
        </p>
        <div className="mt-10">
          <Link href="/">
            <a
              {...fsLabel("Learn 404 - Home")}
              className="inline-flex items-center rounded-md bg-accent px-4 py-2 text-base font-medium text-on-accent shadow-sm hover:brightness-90 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-page"
            >
              Go to the home page
            </a>
          </Link>
        </div>
      </div>
    </Layout>
  )
}

export const getStaticProps = async () => {
  return {
    props: {
      content: coursesJson,
      courses: Object.keys(coursesJson),
    },
  }
}

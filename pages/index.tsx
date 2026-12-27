import Layout from "../components/Layout"
import PageMeta from "../components/PageMeta"
import HomeHero from "../components/Home/HomeHero"
import HomeFeatures from "../components/Home/HomeFeatures"
import HomeCoursesLayout from "../components/Home/HomeCoursesLayout"
import HomeCoursesLayoutMobile from "../components/Home/HomeCoursesLayoutMobile"
import HomeRealWorldExamples from "../components/Home/HomeRealWorldExamples"
import coursesJson from "../data/courses.json"
import realWorldExamples from "../data/real-world-examples.json"
import { progressService } from "../machines/progressService"
import { HOME_PAGE } from "../utils/sitePages"

type Props = {
  content: object
  courses: string[]
}

export default function Home({ content, courses }: Props) {
  return (
    <Layout
      content={content}
      courses={courses}
      progressService={progressService}
    >
      <PageMeta {...HOME_PAGE} />

      <HomeHero />

      <div id="courses">
        <HomeCoursesLayout
          courses={courses}
          content={content}
          progressService={progressService}
        />

        <HomeCoursesLayoutMobile
          courses={courses}
          content={content}
          progressService={progressService}
        />
      </div>
      <HomeFeatures />
      <HomeRealWorldExamples />
    </Layout>
  )
}

export const getStaticProps = async ({}) => {
  const courses = Object.keys(coursesJson)
  return {
    props: {
      content: coursesJson,
      courses,
      realWorldExamples,
    },
  }
}

import Layout from "../../components/Layout"
import PageMeta from "../../components/PageMeta"
import RWEAbout from "../../components/RealWorldExamples/RWEAbout"
import RWETests from "../../components/RealWorldExamples/RWETests"
import RWEHero from "../../components/RealWorldExamples/RWEHero"
import { progressService } from "../../machines/progressService"
import { REAL_WORLD_EXAMPLES_PAGE } from "../../utils/sitePages"
import coursesJson from "../../data/courses.json"
import realWorldExamples from "../../data/real-world-examples.json"

type Props = {
  content: object
  sections: string[]
  rWESections: string[]
}

export default function Home({ content, sections, rWESections }: Props) {
  return (
    <Layout
      content={content}
      courses={sections}
      progressService={progressService}
    >
      <PageMeta {...REAL_WORLD_EXAMPLES_PAGE} />

      <RWEHero />

      <RWEAbout />

      <RWETests
        sections={rWESections}
        content={realWorldExamples}
        progressService={progressService}
      />
    </Layout>
  )
}

export const getStaticProps = async () => {
  const sections = Object.keys(coursesJson)
  const rWESections = Object.keys(realWorldExamples)
  return {
    props: {
      content: coursesJson,
      sections,
      realWorldExamples,
      rWESections,
    },
  }
}

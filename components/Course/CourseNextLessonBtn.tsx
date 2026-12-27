import Link from "next/link"
import { isLessonCompleted } from "../../utils/machineUtils"
import { Lesson } from "common"
import { fsLabel } from "../../utils/fullstory"

type Props = {
  lessons: Lesson[]
  progressService: object
  course: string
}

export default function CourseNextLessonBtn({
  lessons,
  progressService,
  course,
}: Props) {
  const incompleteLessons = lessons
    .map((lesson) => {
      if (!isLessonCompleted(progressService, `${course}/${lesson.slug}`)) {
        return lesson.slug
      }
    })
    .filter((lesson) => lesson !== undefined)

  const buttonText = () => {
    if (!incompleteLessons.length) {
      return "Course Completed"
    }

    if (incompleteLessons.length === lessons.length) {
      return "Start Course"
    } else {
      return "Next Lesson"
    }
  }

  const buttonURL = () => {
    if (!incompleteLessons.length) {
      return "/"
    } else {
      return `${course}/${incompleteLessons[0]}`
    }
  }

  return (
    <Link href={buttonURL()}>
      <a
        data-test="next-lesson-button"
        {...fsLabel(`Learn Course - ${buttonText()}`)}
        className="inline-flex items-center rounded-md border border-transparent bg-accent px-4 py-2 text-base font-medium text-on-accent shadow-sm hover:brightness-90 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-page"
      >
        {incompleteLessons.length === lessons.length && (
          <svg
            aria-hidden="true"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="currentColor"
          >
            <path d="M12.2854 8.42875L3.75725 13.5457C3.42399 13.7456 3 13.5056 3 13.1169V2.8831C3 2.49445 3.42399 2.25439 3.75725 2.45435L12.2854 7.57125C12.6091 7.76546 12.6091 8.23455 12.2854 8.42875Z" />
          </svg>
        )}

        <span className="ml-2">{buttonText()}</span>
      </a>
    </Link>
  )
}

import dynamic from "next/dynamic"
import Link from "next/link"
import { isLessonCompleted } from "../../utils/machineUtils"
import { Course } from "common"
import { CheckIcon } from "@heroicons/react/outline"
import ModeImage from "../ModeImage"

const CompletedLesson = dynamic(() => import("../Progress/CompletedLesson"), {
  ssr: false,
})

const IncompleteLesson = dynamic(() => import("../Progress/IncompleteLesson"), {
  ssr: false,
})

function classNames(...classes) {
  return classes.filter(Boolean).join(" ")
}

type Props = {
  course: string
  content: Course
  progressService: object
}

export default function HomeProgress({
  course,
  content,
  progressService,
}: Props) {
  return (
    <>
      <nav aria-label="Progress" className="" data-test="course-progress">
        <div className="what-you-will-learn my-8 rounded bg-jade-50 p-8 dark:bg-jade-1000 lg:mb-8 lg:mt-0">
          <ModeImage
            src="/images/home/course-icons/book-icon.svg"
            darkSrc="/images/home/course-icons/book-icon-dark.svg"
            alt="book icon"
            width={72}
            height={73}
          />
          <p className="py-6 font-bold text-ink">YOU WILL LEARN</p>

          <div className="font-normal text-quiet">
            <dl className="">
              {content.learnFeatures.map((feature, index) => (
                <div key={index} className="relative mb-6">
                  <dt>
                    <CheckIcon
                      className="absolute h-6 w-6 text-quiet"
                      aria-hidden="true"
                    />
                    <p className="ml-9 text-lg font-medium leading-6 text-quiet">
                      {feature}
                    </p>
                  </dt>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="overflow-hidden">
          {content?.lessons.map((lesson, index) => (
            <Link href={`/${course}/${lesson.slug}`} key={lesson.title}>
              <a data-test={`lesson-progress-link-${index}`}>
                <div
                  data-test={`lesson-${index}`}
                  className="relative mb-6 rounded border py-4 pl-4 lg:py-6"
                >
                  <div className="relative flex items-center">
                    {isLessonCompleted(
                      progressService,
                      `${course}/${lesson.slug}`
                    ) && <CompletedLesson index={index} />}

                    {!isLessonCompleted(
                      progressService,
                      `${course}/${lesson.slug}`
                    ) && <IncompleteLesson index={index} />}

                    {/* Lesson Title */}
                    <span className="ml-2 flex w-full flex-row lg:ml-4">
                      <span className="flex grow items-center font-normal">
                        {lesson.title}
                      </span>

                      <img
                        className="mr-4"
                        src={`/images/home/course-icons/course-play-icon.svg`}
                        alt=""
                      />
                    </span>
                  </div>
                </div>
              </a>
            </Link>
          ))}
        </div>
      </nav>
    </>
  )
}

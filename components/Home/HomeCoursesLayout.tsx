import { useState } from "react"
import { RadioGroup } from "@headlessui/react"
import Image from "next/image"
import dynamic from "next/dynamic"
import { ChevronRightIcon } from "@heroicons/react/solid"
import { fsLabel } from "../../utils/fullstory"

const HomeProgress = dynamic(() => import("./HomeProgress"), {})

function classNames(...classes) {
  return classes.filter(Boolean).join(" ")
}

type Props = {
  content: object
  courses: string[]
  progressService: object
}

export default function HomeCoursesLayout({
  courses,
  content,
  progressService,
}: Props) {
  const [selected, setSelected] = useState(courses[0])

  return (
    <div
      id="courses"
      className="features mx-auto hidden w-full px-8 lg:block xl:py-28 xl:px-44"
    >
      <div className="mx-auto max-w-md px-4 sm:max-w-3xl sm:px-6 lg:max-w-full lg:px-8">
        <h3 className="mt-2 py-8 text-center text-3xl font-bold tracking-tight text-ink sm:text-5xl lg:py-12 xl:mb-24">
          Courses
        </h3>
      </div>

      <div className="mx-auto max-w-3xl sm:px-6 lg:grid lg:max-w-full lg:grid-cols-12 lg:gap-8 lg:px-8">
        {/* Course Selector */}
        <div className="course-selector lg:col-span-6 lg:block">
          <div className="sticky top-2">
            <RadioGroup value={selected} onChange={setSelected}>
              <div className="space-y-4">
                {courses.map((course, index) => (
                  <RadioGroup.Option
                    key={index}
                    value={course}
                    data-test={`course-${index}`}
                    className={({ checked, active }) =>
                      classNames(
                        checked
                          ? "border-2 border-accent shadow-2xl"
                          : "border-2 border-line bg-page",
                        "flex cursor-pointer items-center justify-between rounded-lg px-6 py-4"
                      )
                    }
                  >
                    {({ active, checked }) => (
                      <>
                        <div className="flex items-center">
                          <div className="text-sm">
                            <RadioGroup.Label
                              as="p"
                              className={() =>
                                classNames(
                                  checked || active ? "text-ink" : "text-quiet",
                                  "flex items-center justify-between text-lg font-normal"
                                )
                              }
                            >
                              <Image
                                className="h-8 w-auto sm:h-10"
                                src={`/images/home/course-icons/${course}.svg`}
                                alt=""
                                aria-hidden="true"
                                height={62}
                                width={75}
                              />
                              {content[course].title}
                            </RadioGroup.Label>
                            <RadioGroup.Description
                              as="div"
                              className="text-quiet"
                            ></RadioGroup.Description>
                          </div>
                        </div>
                        <RadioGroup.Description
                          as="div"
                          className="mt-2 flex text-sm sm:mt-0 sm:ml-4 sm:block sm:text-right"
                        >
                          <a
                            href={`/${content[course].slug}`}
                            {...fsLabel("Learn Home - Course Card", {
                              "course-slug": content[course].slug,
                            })}
                            className="inline-flex px-4 py-2 text-base font-medium text-white"
                          >
                            <span className="sr-only">
                              {content[course].title}
                            </span>
                            <ChevronRightIcon
                              aria-hidden="true"
                              className="hidden h-6 w-6 text-ink lg:block"
                            />
                          </a>
                        </RadioGroup.Description>
                        <div
                          className={classNames(
                            active ? "border" : "border-2",
                            checked ? "" : "border-transparent",
                            "pointer-events-none absolute -inset-px rounded-lg"
                          )}
                          aria-hidden="true"
                        />
                      </>
                    )}
                  </RadioGroup.Option>
                ))}
              </div>
            </RadioGroup>
          </div>
        </div>

        {/* Course Progress */}
        <div className="course-progress lg:col-span-6">
          <div className="relative overflow-hidden bg-page">
            <div className="relative lg:px-8">
              <HomeProgress
                course={selected}
                content={content[selected]}
                progressService={progressService}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

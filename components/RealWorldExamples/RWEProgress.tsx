import { ArrowRightIcon } from "@heroicons/react/outline"

export default function RWEProgress({ content }) {
  return (
    <nav role="navigation" aria-label="Progress" className="mt-12">
      <p className="mb-8 font-bold text-link">
        {content?.lessons.length} Examples
      </p>

      <ol className="overflow-hidden">
        {content?.lessons.map((lesson, index) => (
          <a
            href={`/real-world-examples/${lesson.slug}`}
            data-test={`real-world-lesson-${index}`}
            key={index}
          >
            <li data-test={`lesson-${index}`} className="pb-10">
              <div className="group relative flex items-start">
                <span className="flex min-w-0 flex-col">
                  <p className="mb-2 text-lg font-semibold uppercase tracking-wide text-quiet">
                    {lesson.title}
                  </p>

                  <span className="text text-quiet">{lesson.description}</span>
                </span>

                <ArrowRightIcon
                  aria-hidden="true"
                  className="invisible absolute right-2 top-4 h-4 w-4 text-control md:visible"
                />
              </div>
              <div className="mt-4 border" />
            </li>
          </a>
        ))}
      </ol>
    </nav>
  )
}

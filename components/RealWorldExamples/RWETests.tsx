import dynamic from "next/dynamic"
import { ArrowCircleRightIcon } from "@heroicons/react/outline"

const RWEProgress = dynamic(() => import("./RWEProgress"), {
  ssr: false,
})

export default function RWETests({ sections, content, progressService }) {
  return (
    <div className="relative overflow-hidden bg-page py-8 pb-32">
      {sections.map((section, index) => (
        <div key={section} data-test={`real-world-example-${index}`}>
          <div className="relative">
            <div className="lg:mx-auto lg:max-w-5xl lg:px-8">
              <div className="mx-auto max-w-xl px-4 sm:px-6 lg:mx-0 lg:max-w-none lg:py-8">
                <div>
                  <div className="mt-6">
                    <h2
                      data-test={`example-title`}
                      className="mb-12 flex text-3xl font-extrabold tracking-tight text-ink"
                    >
                      <ArrowCircleRightIcon
                        aria-hidden="true"
                        className="mr-4 h-[38px] w-[38px] shrink-0 stroke-1 text-control"
                      />
                      {content[section].title}
                    </h2>

                    <img
                      className="w-full rounded-xl shadow-xl ring-1 ring-black ring-opacity-5 dark:ring-line dark:ring-opacity-100"
                      alt="Website screenshot of Real World App"
                      src={content[section].image}
                    />

                    <p
                      data-test={`example-description`}
                      className="mt-16 text-lg text-quiet"
                    >
                      {content[section].description}
                    </p>
                    <RWEProgress content={content[section]} />
                  </div>
                </div>
              </div>
              <div className="mt-12 sm:mt-16 lg:mt-0">
                <div className="-mr-48 pl-4 sm:pl-6 md:-mr-16 lg:relative lg:m-0 lg:h-full lg:px-0"></div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

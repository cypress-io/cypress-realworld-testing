import Link from "next/link"
import Logo from "../Logo"
import ColorModeSwitch from "../ColorModeSwitch"
import { Fragment } from "react"
import dynamic from "next/dynamic"
import { Popover, Transition } from "@headlessui/react"
import MobileCourses from "./MobileCourses"
import { XIcon } from "@heroicons/react/outline"
import { fsLabel } from "../../utils/fullstory"

const Search = dynamic(() => import("../Search"), {
  ssr: false,
})

type Props = {
  content: object
  courses: string[]
  progressService: object
}

export default function MobileProgressMenu({
  content,
  courses,
  progressService,
}: Props) {
  return (
    <Popover className="relative bg-page lg:hidden">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-center justify-between border-b-2 border-line py-6 md:space-x-10 lg:justify-start">
          <div className="flex justify-start lg:w-0 lg:flex-1">
            <Link href="/">
              <a className="flex" {...fsLabel("Learn Header - Logo")}>
                <span className="sr-only">Workflow</span>
                <Logo />
              </a>
            </Link>
          </div>
          {/* Search and Mobile Hamburger Menu */}
          <div className="flex items-center gap-2 lg:hidden">
            <Search placement="mobile" />
            <Popover.Button
              className="inline-flex items-center justify-center rounded-md bg-page p-2 text-quiet hover:bg-card hover:text-ink focus:outline-none focus:ring-2 focus:ring-inset focus:ring-accent"
              data-test="mobile-menu-button"
            >
              <span className="sr-only">Open menu</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-6 w-6"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"
                />
              </svg>
            </Popover.Button>
          </div>
        </div>
      </div>

      <Transition
        as={Fragment}
        enter="duration-200 ease-out"
        enterFrom="opacity-0 scale-95"
        enterTo="opacity-100 scale-100"
        leave="duration-100 ease-in"
        leaveFrom="opacity-100 scale-100"
        leaveTo="opacity-0 scale-95"
      >
        <Popover.Panel
          focus
          className="absolute inset-x-0 top-0 z-30 origin-top-right transform p-2 transition lg:hidden"
        >
          <div className="divide-y-2 divide-line rounded-lg bg-page shadow-lg ring-1 ring-black ring-opacity-5 dark:ring-line dark:ring-opacity-100">
            <div className="px-5 pt-5 pb-6">
              <div className="flex items-center justify-between">
                <div>
                  <Logo />
                </div>
                <div className="-mr-2">
                  <Popover.Button className="inline-flex items-center justify-center rounded-md bg-page p-2 text-quiet hover:bg-card hover:text-ink focus:outline-none focus:ring-2 focus:ring-inset focus:ring-accent">
                    <span className="sr-only">Close menu</span>
                    <XIcon className="h-6 w-6" aria-hidden="true" />
                  </Popover.Button>
                </div>
              </div>
              <div className="mt-6">
                <MobileCourses
                  courses={courses}
                  content={content}
                  progressService={progressService}
                />
              </div>

              <hr className="my-8 border-line" />
              <div>
                <Link href="/real-world-examples">
                  <a>
                    <span className="sr-only">Real World Examples</span>
                  </a>
                </Link>
              </div>

              <div className="">
                <Link href="/real-world-examples">
                  <a
                    className="text-base font-medium text-ink hover:text-quiet"
                    {...fsLabel("Learn Header - Real World Examples")}
                  >
                    Real World Examples
                  </a>
                </Link>
              </div>

              <div className="mt-8 flex items-center justify-between">
                <span
                  aria-hidden="true"
                  className="text-base font-medium text-ink"
                >
                  Theme
                </span>
                <ColorModeSwitch placement="mobile" />
              </div>
            </div>
          </div>
        </Popover.Panel>
      </Transition>
    </Popover>
  )
}

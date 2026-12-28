import Link from "next/link"
import Image from "next/image"
import { fsLabel } from "../../utils/fullstory"

export default function HomeRealWorldExamples() {
  return (
    <>
      <div className="grid h-full gap-8 bg-indigo-50 p-8 pt-12 dark:bg-indigo-1000 lg:grid-cols-2 lg:p-16">
        {/* Column 1 */}
        <div className="mx-auto flex flex-col justify-center lg:w-6/12">
          <h3 className="mt-2 mb-8 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Real World Examples
          </h3>
          <p className="mt-3 text-base text-quiet lg:w-9/12">
            A payment application to demonstrate real-world usage of Cypress
            testing methods, patterns, and workflows.
          </p>

          <Link href="/real-world-examples">
            <a
              className="mt-12 inline-block rounded-md bg-accent px-4 py-2 text-center text-base text-on-accent hover:brightness-90 focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-page lg:w-6/12"
              {...fsLabel("Learn Home - Real World Examples - See Examples")}
            >
              See Examples
            </a>
          </Link>
        </div>

        {/* Column 2 */}
        <div className="flex w-full flex-col justify-center">
          <Image
            src="/images/home/real-world-app.svg"
            alt="Real World App"
            width={873}
            height={621}
          />
        </div>
      </div>
    </>
  )
}

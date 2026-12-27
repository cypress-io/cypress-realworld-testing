import Image from "next/image"

// Both logos are in the page, and CSS shows the one for the mode, so the first
// paint already has the right one. The dark one draws the wordmark in white,
// like docs.cypress.io's.
export default function Logo() {
  return (
    <>
      <span className="flex dark:hidden">
        <Image
          className="h-8 w-auto sm:h-10"
          src="/images/logo/logo.svg"
          alt="Cypress Logo"
          height={40}
          width={120}
        />
      </span>
      <span className="hidden dark:flex">
        <Image
          className="h-8 w-auto sm:h-10"
          src="/images/logo/logo-dark.svg"
          alt="Cypress Logo"
          height={40}
          width={120}
        />
      </span>
    </>
  )
}

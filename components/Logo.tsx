import ModeImage from "./ModeImage"

export default function Logo() {
  return (
    <ModeImage
      className="h-8 w-auto sm:h-10"
      src="/images/logo/logo.svg"
      darkSrc="/images/logo/logo-dark.svg"
      alt="Cypress Logo"
      height={40}
      width={120}
    />
  )
}

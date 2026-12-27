import { useEffect, useState } from "react"
import { MoonIcon, SunIcon } from "@heroicons/react/outline"
import {
  ColorMode,
  getColorMode,
  onColorModeChange,
  setColorMode,
} from "../utils/colorMode"
import { fsLabel } from "../utils/fullstory"

type Props = {
  /** Which header it sits in, for the FullStory label. */
  placement: "desktop" | "mobile"
}

export default function ColorModeSwitch({ placement }: Props) {
  // The server can't know the mode, so the first render has to match its HTML.
  // The knob and icons follow data-theme in CSS, so they're right from the
  // first paint; this state only catches up the label.
  const [mode, setMode] = useState<ColorMode>("light")

  useEffect(() => {
    const update = () => setMode(getColorMode())
    update()
    return onColorModeChange(update)
  }, [])

  const next: ColorMode = mode === "dark" ? "light" : "dark"

  return (
    <button
      type="button"
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      data-test="color-mode-switch"
      onClick={() => setColorMode(next)}
      className="group relative flex h-10 w-[66px] flex-shrink-0 items-center rounded-full border border-control bg-card p-[3px] transition-colors duration-300 hover:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-page"
      {...fsLabel("Learn Header - Color Mode Switch", {
        placement,
        "next-mode": next,
      })}
    >
      <span
        aria-hidden="true"
        className="flex h-8 w-8 translate-x-[26px] items-center justify-center rounded-full bg-page shadow transition-transform duration-300 motion-reduce:transition-none dark:translate-x-0"
      >
        <SunIcon className="h-5 w-5 text-quiet group-hover:text-accent dark:hidden" />
        <MoonIcon className="hidden h-5 w-5 text-quiet group-hover:text-accent dark:block" />
      </span>
    </button>
  )
}

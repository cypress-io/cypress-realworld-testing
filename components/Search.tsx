import { useEffect, useState } from "react"
import { DocSearch } from "@docsearch/react"
import "@docsearch/css"
import { SEARCH_INDEX, trackSearchClient } from "../utils/fullstory"

// Matches Tailwind's `lg`, where Header.tsx swaps the mobile nav for the desktop one.
const DESKTOP_QUERY = "(min-width: 1024px)"

type Props = {
  // Which header this search sits in. Both headers are always in the DOM (CSS hides
  // one), so each search mounts only while its header is the one on screen. Two
  // mounted DocSearch instances would both open on Ctrl/⌘+K and "/".
  placement: "desktop" | "mobile"
}

function useIsDesktop(): boolean | null {
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null)

  useEffect(() => {
    const query = window.matchMedia(DESKTOP_QUERY)
    const update = () => setIsDesktop(query.matches)
    update()
    // Safari before 14 only has the older addListener/removeListener.
    if (query.addEventListener) {
      query.addEventListener("change", update)
      return () => query.removeEventListener("change", update)
    }
    query.addListener(update)
    return () => query.removeListener(update)
  }, [])

  return isDesktop
}

export default function Search({ placement }: Props) {
  const isDesktop = useIsDesktop()
  if (isDesktop === null || isDesktop !== (placement === "desktop")) {
    return null
  }

  return (
    <DocSearch
      appId={process.env.NEXT_PUBLIC_ALGOLIA_APP_ID}
      apiKey={process.env.NEXT_PUBLIC_ALGOLIA_SEARCH_API_KEY}
      indexName={SEARCH_INDEX}
      disableUserPersonalization={true}
      transformSearchClient={trackSearchClient}
    />
  )
}

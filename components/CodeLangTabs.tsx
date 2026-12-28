import {
  Children,
  isValidElement,
  KeyboardEvent,
  ReactNode,
  useEffect,
  useRef,
  useState,
} from "react"
import {
  CodeLang,
  getCodeLang,
  onCodeLangChange,
  setCodeLang,
} from "../utils/codeLang"
import { trackFullStoryEvent } from "../utils/fullstory"

const TABS: { lang: CodeLang; label: string }[] = [
  { lang: "ts", label: "TypeScript" },
  { lang: "js", label: "JavaScript" },
]

const KEY_TARGETS: Record<string, (index: number) => number> = {
  ArrowLeft: (index) => (index + TABS.length - 1) % TABS.length,
  ArrowRight: (index) => (index + 1) % TABS.length,
  Home: () => 0,
  End: () => TABS.length - 1,
}

type Props = {
  id: string
  /** The TypeScript block, then the JavaScript one, from utils/remarkCodeLangTabs.ts. */
  children: ReactNode
}

export default function CodeLangTabs({ id, children }: Props) {
  const tabList = useRef<HTMLDivElement>(null)
  // The server can't know the saved choice, so the first render has to match its
  // HTML. CSS already shows the right version; this only catches up the ARIA state.
  const [selected, setSelected] = useState<CodeLang>("ts")
  const blocks = Children.toArray(children).filter(isValidElement)

  useEffect(() => {
    const update = () => setSelected(getCodeLang())
    update()
    return onCodeLangChange(update)
  }, [])

  const select = (lang: CodeLang) => {
    if (lang === getCodeLang()) return
    // Samples higher up the page change height too, so keep these tabs still.
    const top = tabList.current.getBoundingClientRect().top
    setCodeLang(lang)
    window.scrollBy(0, tabList.current.getBoundingClientRect().top - top)
    trackFullStoryEvent("Tab Selected", {
      groupId: "cypress-lang",
      value: lang,
    })
  }

  const onKeyDown = (event: KeyboardEvent, index: number) => {
    const target = KEY_TARGETS[event.key]?.(index)
    if (target === undefined) return
    event.preventDefault()
    const tab = tabList.current.children[target] as HTMLElement
    tab.focus({ preventScroll: true })
    select(TABS[target].lang)
  }

  return (
    <div className="code-lang-tabs">
      <div
        ref={tabList}
        role="tablist"
        aria-label="Code sample language"
        className="flex rounded-t-md bg-gray-900 px-2"
      >
        {TABS.map(({ lang, label }, index) => (
          <button
            key={lang}
            type="button"
            role="tab"
            id={`${id}-${lang}-tab`}
            aria-controls={`${id}-${lang}`}
            aria-selected={selected === lang}
            tabIndex={selected === lang ? 0 : -1}
            data-code-lang-tab={lang}
            onClick={() => select(lang)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className="border-b-2 border-transparent px-3 py-2 text-sm font-semibold text-gray-400 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white"
          >
            {label}
          </button>
        ))}
      </div>
      {TABS.map(({ lang }, index) => (
        <div
          key={lang}
          role="tabpanel"
          id={`${id}-${lang}`}
          aria-labelledby={`${id}-${lang}-tab`}
          tabIndex={0}
          data-code-lang-panel={lang}
          className="rounded-b-md focus:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-page"
        >
          {blocks[index]}
        </div>
      ))}
    </div>
  )
}

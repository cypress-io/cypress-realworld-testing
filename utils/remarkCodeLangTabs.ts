import { tsToJs } from "./tsToJs"

/** For TypeScript that has no JavaScript version, such as an enum. */
export const TS_ONLY = "tsOnly"

type MdastNode = {
  type: string
  lang?: string | null
  meta?: string | null
  value?: string
  children?: MdastNode[]
  data?: { hName: string; hProperties: Record<string, string> }
}

/**
 * Pairs each TypeScript block with its JavaScript version in a `CodeLangTabs`
 * component. A block whose two versions are the same, or that's only types,
 * stays a plain block, and so does one marked ```ts tsOnly.
 */
export function remarkCodeLangTabs() {
  return (tree: MdastNode) => {
    let count = 0

    const visit = (parent: MdastNode) => {
      parent.children = parent.children?.map((node) => {
        visit(node)
        if (node.type !== "code" || !/^tsx?$/.test(node.lang ?? "")) return node

        if (node.meta === TS_ONLY) return { ...node, meta: null }

        const js = tsToJs(node.value, node.lang as "ts" | "tsx")
        if (js === undefined || js === node.value) return node

        count += 1
        return {
          type: "codeLangTabs",
          data: {
            hName: "CodeLangTabs",
            hProperties: { id: `code-sample-${count}` },
          },
          children: [
            node,
            { ...node, lang: node.lang.replace("ts", "js"), value: js },
          ],
        }
      })
    }
    visit(tree)
  }
}

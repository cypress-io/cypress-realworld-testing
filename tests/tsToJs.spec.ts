import { expect } from "chai"
import { remarkCodeLangTabs } from "../utils/remarkCodeLangTabs"
import { toJsFileNames, tsToJs } from "../utils/tsToJs"

describe("tsToJs", () => {
  it("removes types and leaves the rest of the code as written", () => {
    expect(
      tsToJs(
        [
          "let start: string",
          "const ctx = {} as Ctx;",
          "",
          "// Find the user",
          "function find<T>(this: Window, id?: number, ...rest: T[]): User {",
          "  return (users as User[]).find((user: User) => user!.id === id)!",
          "}",
          "const [el] = useState<User | null>(null), opts = { a: 1 } satisfies Opts",
        ].join("\n")
      )
    ).to.equal(
      [
        "let start",
        "const ctx = {};",
        "",
        "// Find the user",
        "function find(id, ...rest) {",
        "  return users.find((user) => user.id === id)",
        "}",
        "const [el] = useState(null), opts = { a: 1 }",
      ].join("\n")
    )
  })

  it("keeps the React import that JSX needs", () => {
    const start = 'import React from "react"\nconst A'
    expect(tsToJs(`${start}: React.FC<Props> = () => <div />`, "tsx")).to.equal(
      `${start} = () => <div />`
    )
  })

  it("removes a type's import when a property has the same name", () => {
    expect(
      tsToJs(
        'import { User } from "../models"\nfind((res: { body: User }) => res.body.User)'
      )
    ).to.equal("find((res) => res.body.User)")
    expect(
      tsToJs('import { User } from "../models"\nconst a: User = { User: 1 }')
    ).to.equal("const a = { User: 1 }")
  })

  it("keeps the code that shares a line with a type", () => {
    expect(tsToJs("const n = 1; type B = string\nrun(n)")).to.equal(
      "const n = 1;\nrun(n)"
    )
    expect(tsToJs("if (a) { type B = string; run() }")).to.equal(
      "if (a) { run() }"
    )
  })

  it("keeps an arrow function returning its object", () => {
    expect(tsToJs("const f = () => <Foo>{ a: 1 }")).to.equal(
      "const f = () => ({ a: 1 })"
    )
    expect(tsToJs("const f = () => <Foo><any>{ a: 1 }")).to.equal(
      "const f = () => ({ a: 1 })"
    )
  })

  it("keeps the parentheses that change what the code does", () => {
    expect(tsToJs("new (load() as any).Client()")).to.equal(
      "new (load()).Client()"
    )
    expect(tsToJs("(new Foo as Bar).x")).to.equal("(new Foo).x")
    expect(tsToJs("(a?.b as Foo).c")).to.equal("(a?.b).c")
    expect(tsToJs("(this.user as User).id")).to.equal("this.user.id")
  })

  it("keeps the semicolon that guards the next line", () => {
    expect(
      tsToJs("const a = b()\ntype Id = string\n;[1, 2].forEach(run)")
    ).to.equal("const a = b()\n;[1, 2].forEach(run)")
  })

  it("removes imports and exports of names that are only types", () => {
    expect(
      tsToJs('import { D } from "./d"\nclass A implements D {\n  run() {}\n}')
    ).to.equal("class A {\n  run() {}\n}")
    expect(
      tsToJs("const a = 1\ninterface User { id: string }\nexport { a, User }")
    ).to.equal("const a = 1\nexport { a }")
    expect(tsToJs("const a = 1\nexport { type User, a }")).to.equal(
      "const a = 1\nexport { a }"
    )
  })

  it("keeps every file's name in a sample that shows several files", () => {
    expect(
      tsToJs(
        [
          "// cypress/e2e/home.cy.ts",
          'cy.getByData("hero")',
          "",
          "// cypress/support/commands.ts",
          "declare global {",
          "  namespace Cypress {",
          "    interface Chainable {",
          "      getByData(selector: string): Chainable",
          "    }",
          "  }",
          "}",
          'Cypress.Commands.add("getByData", (selector) => cy.get(selector))',
        ].join("\n")
      )
    ).to.equal(
      [
        "// cypress/e2e/home.cy.js",
        'cy.getByData("hero")',
        "",
        "// cypress/support/commands.js",
        'Cypress.Commands.add("getByData", (selector) => cy.get(selector))',
      ].join("\n")
    )
  })

  it("leaves comment-like text in a string alone", () => {
    expect(
      tsToJs("// @ts-ignore\nconst t: string = `\n// @ts-ignore\n`")
    ).to.equal("const t = `\n// @ts-ignore\n`")
  })

  it("removes abstract properties and accessors", () => {
    expect(
      tsToJs(
        "abstract class A {\n  abstract name: string\n  abstract get id(): number\n  run() {}\n}"
      )
    ).to.equal("class A {\n  run() {}\n}")
  })

  it("keeps a file label that has more text after the path", () => {
    expect(
      tsToJs(
        "// cypress/e2e/home.cy.ts (excerpt)\nimport type { User } from './m'\nconst u: User = load()"
      )
    ).to.equal("// cypress/e2e/home.cy.js (excerpt)\nconst u = load()")
  })

  it("adds the semicolon that keeps two lines apart", () => {
    expect(
      tsToJs("const a = b\ntype X = string\n[1, 2].forEach(run)")
    ).to.equal("const a = b\n;[1, 2].forEach(run)")
    expect(
      tsToJs(
        "const a = b\ninterface X {}\n// Then run it\n(load() as any).run()"
      )
    ).to.equal("const a = b\n// Then run it\n;(load()).run()")
    expect(
      tsToJs("const a = b;\ntype X = string\n[1, 2].forEach(run)")
    ).to.equal("const a = b;\n[1, 2].forEach(run)")
  })

  it("fails when removing the types would join two statements", () => {
    expect(() =>
      tsToJs("const a = b\ntype X = string\n/* note */\n[1].map(f)")
    ).to.throw("would run differently")
  })

  it("removes the ? from optional methods", () => {
    expect(tsToJs("class A {\n  run?(): void {}\n}")).to.equal(
      "class A {\n  run() {}\n}"
    )
    expect(tsToJs("const o = { run?() {} }")).to.equal("const o = { run() {} }")
  })

  it("removes type-only exports and re-exports", () => {
    expect(
      tsToJs("interface Foo { a: number }\nexport type { Foo }\nconst x = 1")
    ).to.equal("const x = 1")
    expect(tsToJs('export { type Foo, bar } from "./x"')).to.equal(
      'export { bar } from "./x"'
    )
  })

  it("renames files in strings and comments, but not in code", () => {
    expect(tsToJs("const s: string = `${obj.ts} in home.cy.ts`")).to.equal(
      "const s = `${obj.ts} in home.cy.js`"
    )
    expect(
      tsToJs("const re: RegExp = /'/; const a = x.ts; run('y.ts')")
    ).to.equal("const re = /'/; const a = x.ts; run('y.js')")
  })

  it("removes types from classes", () => {
    expect(
      tsToJs(
        "class A extends B<C> implements D {\n  private readonly x?: number = 1\n  y!: string\n  get(): void {}\n}"
      )
    ).to.equal("class A extends B {\n  x = 1\n  y\n  get() {}\n}")
  })

  it("removes declare global with the export {} that only it needs", () => {
    expect(
      tsToJs(
        [
          "// cypress/support/commands.ts",
          "declare global {",
          "  namespace Cypress {}",
          "}",
          "",
          'Cypress.Commands.add("a", () => {})',
          "",
          "// Makes this file a module.",
          "export {}",
        ].join("\n")
      )
    ).to.equal(
      '// cypress/support/commands.js\nCypress.Commands.add("a", () => {})'
    )
    expect(tsToJs("run()\n\nexport {}")).to.equal("run()\n\nexport {}")
  })

  it("keeps imports and exports, except the ones for types", () => {
    const code =
      'import { defineConfig } from "cypress"\n\nexport default defineConfig({})\nexport const a = 1'
    expect(tsToJs(code)).to.equal(code)
    expect(
      tsToJs(
        'import type { A } from "a"\nimport { User } from "b"\nimport c, { D, e, unused } from "c"\n\nc(e, (user: User, d: D) => {})'
      )
    ).to.equal('import c, { e, unused } from "c"\n\nc(e, (user, d) => {})')
  })

  it("removes comments that only TypeScript reads", () => {
    expect(
      tsToJs(
        '/// <reference types="cypress" />\n// @ts-ignore\ncy.a()\n// Why\ncy.b()'
      )
    ).to.equal("cy.a()\n// Why\ncy.b()")
  })

  it("converts a fragment without closing its braces", () => {
    expect(tsToJs("it('a', () => {\n  const a: number = 1")).to.equal(
      "it('a', () => {\n  const a = 1"
    )
  })

  it("renames files in comments and strings, but not in code", () => {
    expect(
      tsToJs('// home.cy.ts\nimport "./utils.ts"\nconst t = event.ts')
    ).to.equal('// home.cy.js\nimport "./utils.js"\nconst t = event.ts')
  })

  it("returns undefined for a sample that's only types", () => {
    expect(tsToJs("// types.ts\ninterface User {\n  id: string\n}")).to.equal(
      undefined
    )
  })

  it("throws for TypeScript that removing types can't convert", () => {
    expect(() => tsToJs("enum Status { a }")).to.throw("an enum")
    expect(() => tsToJs("class A { constructor(private a: B) {} }")).to.throw(
      "a parameter property"
    )
  })
})

describe("toJsFileNames", () => {
  it("renames TypeScript files", () => {
    expect(
      toJsFileNames("cypress.config.ts, App.tsx and cypress/e2e/*.cy.ts.")
    ).to.equal("cypress.config.js, App.jsx and cypress/e2e/*.cy.js.")
  })

  it("leaves URLs, type declarations, and lists of extensions alone", () => {
    const text = "https://a.com/b.ts cypress/index.d.ts **/*.cy.{js,ts}"
    expect(toJsFileNames(text)).to.equal(text)
  })
})

describe("remarkCodeLangTabs", () => {
  const transform = (lang: string, value: string, meta = null) => {
    const tree = {
      type: "root",
      children: [
        { type: "admonition", children: [{ type: "code", lang, meta, value }] },
      ],
    }
    remarkCodeLangTabs()(tree)
    return tree.children[0].children[0] as any
  }

  it("puts the TypeScript block first, then the JavaScript one", () => {
    const tabs = transform("ts", "const a: number = 1")
    expect(tabs.data).to.deep.equal({
      hName: "CodeLangTabs",
      hProperties: { id: "code-sample-1" },
    })
    expect(tabs.children.map(({ lang, value }) => [lang, value])).to.deep.equal(
      [
        ["ts", "const a: number = 1"],
        ["js", "const a = 1"],
      ]
    )
  })

  it("leaves a block alone when a switcher would add nothing", () => {
    expect(transform("ts", "cy.visit('/')").type).to.equal("code")
    expect(transform("ts", "type A = string").type).to.equal("code")
    expect(transform("js", "const a = 1 // a.ts").type).to.equal("code")
  })

  it("shows a tsOnly block as TypeScript, without the marker", () => {
    expect(transform("ts", "enum A { b }", "tsOnly")).to.deep.include({
      type: "code",
      lang: "ts",
      meta: null,
    })
  })
})

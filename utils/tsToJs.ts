import ts from "typescript"

type Edit = { start: number; end: number; text?: string }

const FILE_NAME = /([\w*\])}-])\.([mc]?)ts(x?)(?!\w|\.\w)/g

/** `home.cy.ts` becomes `home.cy.js`. URLs and `.d.ts` files have no JavaScript version. */
export const toJsFileNames = (text: string): string =>
  text.replace(/[^\s"'`]+/g, (word) =>
    word.includes("://") || /\.d\.[mc]?ts\b/.test(word)
      ? word
      : word.replace(FILE_NAME, "$1.$2js$3")
  )

const TYPE_ONLY_COMMENT = /^(?:\/\/\/ *<reference\b|\/\/ *@ts-)/

// A comment that starts with a path, such as `// cypress/support/commands.ts`
const FILE_LABEL = /^\/\/ *[\w./@-]+\.[mc]?tsx?(?![\w.])/

const ERASED_MODIFIERS = new Set([
  ts.SyntaxKind.AbstractKeyword,
  ts.SyntaxKind.DeclareKeyword,
  ts.SyntaxKind.OverrideKeyword,
  ts.SyntaxKind.PrivateKeyword,
  ts.SyntaxKind.ProtectedKeyword,
  ts.SyntaxKind.PublicKeyword,
  ts.SyntaxKind.ReadonlyKeyword,
])

const modifiersOf = (node: ts.Node): readonly ts.Modifier[] =>
  (ts.canHaveModifiers(node) && ts.getModifiers(node)) || []

const isDeclared = (node: ts.Node) =>
  modifiersOf(node).some(({ kind }) => kind === ts.SyntaxKind.DeclareKeyword)

const isTypeOnly = (node: ts.Node): boolean =>
  ts.isInterfaceDeclaration(node) ||
  ts.isTypeAliasDeclaration(node) ||
  ts.isIndexSignatureDeclaration(node) ||
  isDeclared(node) ||
  (ts.isExportDeclaration(node) && node.isTypeOnly) ||
  // Overloads, and abstract methods and accessors
  ((ts.isFunctionDeclaration(node) ||
    ts.isMethodDeclaration(node) ||
    ts.isConstructorDeclaration(node) ||
    ts.isAccessor(node)) &&
    !node.body) ||
  (ts.isPropertyDeclaration(node) &&
    modifiersOf(node).some(
      ({ kind }) => kind === ts.SyntaxKind.AbstractKeyword
    ))

const isEmptyExport = (node: ts.Node) =>
  ts.isExportDeclaration(node) &&
  !node.moduleSpecifier &&
  node.exportClause &&
  ts.isNamedExports(node.exportClause) &&
  !node.exportClause.elements.length

const isImplements = (node: ts.Node) =>
  ts.isHeritageClause(node) && node.token === ts.SyntaxKind.ImplementsKeyword

/** A name like `User` in `body.User` or `{ User: 1 }`, which doesn't refer to an import. */
const isMemberName = (node: ts.Identifier): boolean => {
  const { parent } = node
  if (ts.isQualifiedName(parent)) return parent.right === node
  if (ts.isBindingElement(parent)) return parent.propertyName === node
  return (
    (ts.isPropertyAccessExpression(parent) ||
      ts.isPropertyAssignment(parent) ||
      ts.isPropertySignature(parent) ||
      ts.isJsxAttribute(parent) ||
      ts.isClassElement(parent)) &&
    parent.name === node
  )
}

/** Imported names the code uses as types and nowhere else. */
const findTypeNames = (source: ts.SourceFile): Set<string> => {
  const types = new Set<string>()
  const values = new Set<string>()
  const visit = (node: ts.Node, inType: boolean) => {
    if (ts.isImportDeclaration(node)) return
    if (ts.isExportSpecifier(node)) return
    if (ts.isIdentifier(node) && !isMemberName(node)) {
      ;(inType ? types : values).add(node.text)
    }
    // The classic JSX runtime calls `React.createElement`.
    if (ts.isJsxOpeningLikeElement(node) || ts.isJsxFragment(node)) {
      values.add("React")
    }
    const isType =
      inType ||
      isTypeOnly(node) ||
      isImplements(node) ||
      (ts.isTypeNode(node) && !ts.isExpressionWithTypeArguments(node))
    ts.forEachChild(node, (child) => visit(child, isType))
  }
  visit(source, false)
  return new Set([...Array.from(types)].filter((name) => !values.has(name)))
}

const withoutAssertions = (node: ts.Expression): ts.Expression =>
  ts.isTypeAssertionExpression(node) ? withoutAssertions(node.expression) : node

/** `user` and `this.user.name`, but not a call or an optional chain. */
const isPlainName = (node: ts.Node): boolean =>
  ts.isIdentifier(node) ||
  node.kind === ts.SyntaxKind.ThisKeyword ||
  (ts.isPropertyAccessExpression(node) &&
    !node.questionDotToken &&
    isPlainName(node.expression))

/** A statement in a list of them, or a class member, but not a lone `;`. */
const isCounted = (node: ts.Node): boolean => {
  const { parent } = node
  if (!parent || ts.isEmptyStatement(node)) return false
  if (ts.isClassLike(parent)) {
    return (
      !ts.isSemicolonClassElement(node) &&
      parent.members.includes(node as ts.ClassElement)
    )
  }
  const statements = (parent as { statements?: ts.NodeArray<ts.Node> })
    .statements
  return !!statements?.includes(node)
}

const countStatements = (node: ts.Node): number => {
  let count = isCounted(node) ? 1 : 0
  ts.forEachChild(node, (child) => {
    count += countStatements(child)
  })
  return count
}

// A line starting with one of these continues the line above unless a `;` ends it.
const CONTINUES_LINE = /^[ \t]*(?:[[(`+-]|\/(?![/*]))/

const findEdits = (
  source: ts.SourceFile
): { edits: Edit[]; removedStatements: number } => {
  const code = source.text
  const edits: Edit[] = []
  const typeNames = findTypeNames(source)
  const declaresGlobal = source.statements.some(
    (node) => ts.isModuleDeclaration(node) && isDeclared(node)
  )

  let removedStatements = 0
  const erase = (start: number, end: number) => edits.push({ start, end })

  /**
   * Where a statement ends. TypeScript counts the `;` that starts the next
   * line, as in `;[1, 2].forEach(run)`, as this statement's, but it guards the
   * next one.
   */
  const endOf = (node: ts.Node): number => {
    const tokens = node.getChildren(source)
    const last = tokens[tokens.length - 1]
    const before = tokens[tokens.length - 2]
    return last?.kind === ts.SyntaxKind.SemicolonToken &&
      before &&
      code.slice(before.end, last.getStart(source)).includes("\n")
      ? before.end
      : node.end
  }

  /** Erases whole lines, the comment that sits directly above, and the blank lines after. */
  const eraseLines = (node: ts.Node) => {
    removedStatements += countStatements(node)
    const nodeEnd = endOf(node)
    let start = code.lastIndexOf("\n", node.getStart(source) - 1) + 1
    const before = code.slice(start, node.getStart(source))
    if (before.trim()) {
      const [after] = code.slice(nodeEnd).match(/^;?[ \t]*/)
      const end = nodeEnd + after.length
      const endsLine = end === code.length || code[end] === "\n"
      erase(start + (endsLine ? before.trimEnd() : before).length, end)
      return
    }
    const comments = ts.getLeadingCommentRanges(code, node.getFullStart()) ?? []
    for (const comment of comments.reverse()) {
      const text = code.slice(comment.pos, comment.end)
      const isAttached = !/\n[ \t]*\n/.test(code.slice(comment.end, start))
      if (!isAttached || FILE_LABEL.test(text)) break
      start = code.lastIndexOf("\n", comment.pos - 1) + 1
    }
    const rest = code.slice(nodeEnd).match(/^;?[ \t]*(?:\n[ \t]*(?=\n|$))*\n?/)
    const end = nodeEnd + rest[0].length
    erase(start, end)

    // Without the erased line, the lines around it would join into one statement.
    const above = code.slice(0, start).trimEnd()
    const [commentLines] = code
      .slice(end)
      .match(/^(?:[ \t]*(?:\/\/[^\n]*)?\n)*/)
    const next = code.slice(end + commentLines.length).match(CONTINUES_LINE)
    if (next && above && !/[;{]$/.test(above)) {
      const at = end + commentLines.length + next[0].length - 1
      edits.push({ start: at, end: at, text: ";" })
    }
  }

  const eraseAngleBrackets = (list?: ts.NodeArray<ts.Node>) => {
    if (list) erase(list.pos - 1, code.indexOf(">", list.end) + 1)
  }

  const unsupported = (node: ts.Node, what: string) => {
    throw new Error(
      `This TypeScript sample uses ${what}, which has no JavaScript version. Rewrite it, or mark the block \`\`\`ts tsOnly:\n\n${node.getText(
        source
      )}`
    )
  }

  const visitImport = (node: ts.ImportDeclaration) => {
    const clause = node.importClause
    if (!clause) return
    const named = clause.namedBindings
    const isErased = (name: ts.Identifier) => typeNames.has(name.text)
    const keepsDefault = clause.name && !isErased(clause.name)
    const kept =
      named && ts.isNamedImports(named)
        ? named.elements.filter(
            (element) => !element.isTypeOnly && !isErased(element.name)
          )
        : []
    const keepsNamespace =
      named && ts.isNamespaceImport(named) && !isErased(named.name)

    if (clause.isTypeOnly || !(keepsDefault || kept.length || keepsNamespace)) {
      eraseLines(node)
      return
    }
    const parts = [
      keepsDefault && clause.name.text,
      keepsNamespace && named.getText(source),
      kept.length &&
        (kept.length === (named as ts.NamedImports).elements.length
          ? named.getText(source)
          : `{ ${kept.map((element) => element.getText(source)).join(", ")} }`),
    ]
    edits.push({
      start: clause.getStart(source),
      end: clause.end,
      text: parts.filter(Boolean).join(", "),
    })
  }

  const visitExport = (node: ts.ExportDeclaration) => {
    const named = node.exportClause
    if (!named || !ts.isNamedExports(named)) return
    // A name re-exported from another file could be a type or a value.
    const kept = named.elements.filter(
      (element) =>
        !element.isTypeOnly &&
        (node.moduleSpecifier ||
          !typeNames.has(
            (element.propertyName ?? element.name).getText(source)
          ))
    )
    if (kept.length === named.elements.length) return
    if (!kept.length) return eraseLines(node)
    edits.push({
      start: named.getStart(source),
      end: named.end,
      text: `{ ${kept.map((element) => element.getText(source)).join(", ")} }`,
    })
  }

  /** Lines that hold only `// @ts-ignore` or `/// <reference ...>`. */
  const eraseTypeOnlyComments = () => {
    const visitTokens = (node: ts.Node) => {
      if (ts.isJsxText(node)) return
      const children = node.getChildren(source)
      if (children.length) return children.forEach(visitTokens)
      for (const comment of ts.getLeadingCommentRanges(code, node.pos) ?? []) {
        const start = code.lastIndexOf("\n", comment.pos - 1) + 1
        const text = code.slice(comment.pos, comment.end)
        if (
          code.slice(start, comment.pos).trim() ||
          !TYPE_ONLY_COMMENT.test(text)
        ) {
          continue
        }
        erase(start, comment.end + (code[comment.end] === "\n" ? 1 : 0))
      }
    }
    visitTokens(source)
  }

  const visit = (node: ts.Node): void => {
    if (ts.isImportDeclaration(node)) return visitImport(node)
    if (
      ts.isExportDeclaration(node) &&
      !node.isTypeOnly &&
      !isEmptyExport(node)
    ) {
      return visitExport(node)
    }
    if (isTypeOnly(node) || (declaresGlobal && isEmptyExport(node))) {
      return eraseLines(node)
    }
    if (ts.isEnumDeclaration(node)) unsupported(node, "an enum")
    if (ts.isModuleDeclaration(node)) unsupported(node, "a namespace")
    if (ts.isImportEqualsDeclaration(node) || ts.isExportAssignment(node)) {
      if (!ts.isExportAssignment(node) || node.isExportEquals) {
        unsupported(node, "`import =` or `export =`")
      }
    }

    if (ts.isParameter(node)) {
      if (modifiersOf(node).length) unsupported(node, "a parameter property")
      if (node.name.getText(source) === "this") {
        const comma = code.slice(node.end).match(/^\s*,\s*/)
        return void erase(
          node.getStart(source),
          node.end + (comma ? comma[0].length : 0)
        )
      }
    }

    modifiersOf(node)
      .filter(({ kind }) => ERASED_MODIFIERS.has(kind))
      .forEach((modifier) => {
        const space = code.slice(modifier.end).match(/^\s*/)[0].length
        erase(modifier.getStart(source), modifier.end + space)
      })

    if (
      ts.isVariableDeclaration(node) ||
      ts.isParameter(node) ||
      ts.isPropertyDeclaration(node)
    ) {
      const end =
        node.type?.end ??
        (ts.isVariableDeclaration(node)
          ? node.exclamationToken
          : node.questionToken
        )?.end
      if (end) erase(node.name.end, end)
    } else if (ts.isFunctionLike(node) && node.type) {
      erase(node.type.pos - 1, node.type.end)
    }
    if (ts.isMethodDeclaration(node) && node.questionToken) {
      erase(node.questionToken.getStart(source), node.questionToken.end)
    }

    if (ts.isFunctionLike(node) || ts.isClassLike(node)) {
      eraseAngleBrackets(node.typeParameters)
    }
    if (
      ts.isCallOrNewExpression(node) ||
      ts.isTaggedTemplateExpression(node) ||
      ts.isExpressionWithTypeArguments(node) ||
      ts.isJsxOpeningLikeElement(node)
    ) {
      eraseAngleBrackets(node.typeArguments)
    }
    if (isImplements(node)) return void erase(node.pos, node.end)

    if (
      ts.isAsExpression(node) ||
      ts.isSatisfiesExpression(node) ||
      ts.isNonNullExpression(node)
    ) {
      erase(node.expression.end, node.end)
    } else if (ts.isTypeAssertionExpression(node)) {
      // Without parentheses, an arrow function would read the object as its body.
      const needsParentheses =
        ts.isArrowFunction(node.parent) &&
        withoutAssertions(node).getText(source).startsWith("{")
      edits.push({
        start: node.getStart(source),
        end: node.expression.getStart(source),
        text: needsParentheses ? "(" : "",
      })
      if (needsParentheses) {
        edits.push({ start: node.end, end: node.end, text: ")" })
      }
    }

    // `(user as User).id` reads better as `user.id` than as `(user).id`.
    if (
      ts.isParenthesizedExpression(node) &&
      ts.isPropertyAccessExpression(node.parent) &&
      ts.isAsExpression(node.expression) &&
      isPlainName(node.expression.expression)
    ) {
      erase(node.getStart(source), node.expression.getStart(source))
      erase(node.expression.end, node.end)
    }

    ts.forEachChild(node, (child) => {
      if (!ts.isTypeNode(child) || ts.isExpressionWithTypeArguments(child)) {
        visit(child)
      }
    })
  }
  visit(source)
  eraseTypeOnlyComments()

  return {
    edits: edits.sort((a, b) => a.start - b.start),
    removedStatements,
  }
}

const parse = (code: string, extension: string): ts.SourceFile =>
  ts.createSourceFile(`sample.${extension}`, code, ts.ScriptTarget.ESNext, true)

const TEXT_TOKENS = new Set([
  ts.SyntaxKind.StringLiteral,
  ts.SyntaxKind.NoSubstitutionTemplateLiteral,
  ts.SyntaxKind.TemplateHead,
  ts.SyntaxKind.TemplateMiddle,
  ts.SyntaxKind.TemplateTail,
])

/** Renames `.ts` files in strings and comments, but not in code such as `${obj.ts}`. */
const renameFileNames = (code: string, extension: string): string => {
  const source = parse(code, extension)
  const ranges = new Map<number, number>()
  const visit = (node: ts.Node) => {
    if (ts.isJsxText(node)) return
    const children = node.getChildren(source)
    if (children.length) return children.forEach(visit)
    if (TEXT_TOKENS.has(node.kind)) ranges.set(node.getStart(source), node.end)
    const comments = [
      ...(ts.getLeadingCommentRanges(code, node.pos) ?? []),
      ...(ts.getTrailingCommentRanges(code, node.end) ?? []),
    ]
    for (const { pos, end } of comments) ranges.set(pos, end)
  }
  visit(source)

  let renamed = ""
  let position = 0
  for (const [start, end] of Array.from(ranges).sort(([a], [b]) => a - b)) {
    if (start < position) continue
    renamed +=
      code.slice(position, start) + toJsFileNames(code.slice(start, end))
    position = end
  }
  return renamed + code.slice(position)
}

const syntaxErrors = (code: string, extension: string): ts.Diagnostic[] =>
  ts.transpileModule(code, {
    fileName: `sample.${extension}`,
    reportDiagnostics: true,
    compilerOptions: {
      allowJs: true,
      jsx: ts.JsxEmit.Preserve,
      module: ts.ModuleKind.ESNext,
      target: ts.ScriptTarget.ESNext,
    },
  }).diagnostics

// TypeScript reports type syntax in a JavaScript file with codes 8000 to 8999.
const isTypeSyntaxError = ({ code }: ts.Diagnostic) =>
  code >= 8000 && code < 9000

/**
 * The JavaScript version of a TypeScript sample. It cuts the types out of the
 * original text instead of printing compiler output, because many samples are
 * fragments with unclosed braces that a printer would close or reject.
 *
 * Returns the code unchanged when it's already JavaScript, and undefined when
 * it's only types.
 */
export const tsToJs = (
  code: string,
  extension: "ts" | "tsx" = "ts"
): string | undefined => {
  const source = parse(code, extension)

  const { edits, removedStatements } = findEdits(source)
  let js = ""
  let position = 0
  for (const { start, end, text = "" } of edits) {
    js += code.slice(position, Math.max(start, position)) + text
    position = Math.max(end, position)
  }
  js += code.slice(position)
  if (js !== code) js = js.trimEnd()
  js = renameFileNames(js, extension === "tsx" ? "jsx" : "js")

  const jsExtension = extension === "tsx" ? "jsx" : "js"
  if (source.statements.length && !parse(js, jsExtension).statements.length) {
    return undefined
  }

  const isFragment = syntaxErrors(code, extension).length > 0
  const errors = syntaxErrors(js, jsExtension).filter(
    (error) => !isFragment || isTypeSyntaxError(error)
  )
  if (errors.length) {
    throw new Error(
      `Can't make a JavaScript version of this TypeScript sample (${ts.flattenDiagnosticMessageText(
        errors[0].messageText,
        "\n"
      )}):\n\n${code}`
    )
  }
  // Fragments parse with guesses, so only whole samples can be compared.
  const statements = countStatements(parse(js, jsExtension))
  if (
    !isFragment &&
    statements !== countStatements(source) - removedStatements
  ) {
    throw new Error(
      `The JavaScript version of this TypeScript sample would run differently, because removing the types joined two statements. Rewrite it, or mark the block \`\`\`ts tsOnly:\n\n${code}`
    )
  }
  return js
}

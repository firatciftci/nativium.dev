import type { GrammarRule } from "@twinkleplop/core";
import {
  ALNUM,
  create_language,
  DIGIT,
  enter,
  fallback,
  keyword,
  leave,
  LETTER,
  match,
  on,
  promote_function_calls,
  promote_pascal_case,
  tag,
} from "@twinkleplop/core";
import { compile, define_grammar } from "@twinkleplop/core/compile";
import * as TOKENS from "@twinkleplop/core/tokens";

const KEYWORDS = [
  "abstract",
  "as",
  "break",
  "by",
  "catch",
  "class",
  "companion",
  "const",
  "continue",
  "data",
  "do",
  "else",
  "enum",
  "finally",
  "for",
  "fun",
  "if",
  "import",
  "in",
  "init",
  "inline",
  "interface",
  "internal",
  "is",
  "lateinit",
  "object",
  "open",
  "override",
  "package",
  "private",
  "protected",
  "public",
  "return",
  "sealed",
  "super",
  "suspend",
  "this",
  "throw",
  "to",
  "try",
  "typealias",
  "val",
  "var",
  "vararg",
  "when",
  "where",
  "while",
];

const OPERATORS = [
  "===",
  "!==",
  "..<",
  "->",
  "?:",
  "?.",
  "!!",
  "::",
  "&&",
  "||",
  "==",
  "!=",
  "<=",
  ">=",
  "+=",
  "-=",
  "*=",
  "/=",
  "++",
  "--",
  "..",
  "+",
  "-",
  "*",
  "/",
  "%",
  "=",
  "<",
  ">",
  "!",
  "?",
];

const code: Array<GrammarRule> = [
  on([" ", "\t", "\n", "\r"]),
  match("//", TOKENS.comment, enter("line_comment")),
  match("/*", TOKENS.comment, enter("block_comment")),
  match('"""', TOKENS.string, enter("raw_string")),
  match('"', TOKENS.string, enter("string")),
  match("@", TOKENS.decorator, enter("annotation")),
  match(OPERATORS, TOKENS.operator),
  match([",", ";", ":", ".", "[", "]", "(", ")"], TOKENS.punctuation),
  keyword(KEYWORDS),
  keyword(["true", "false"], {}, TOKENS.boolean),
  keyword(["null"], {}, TOKENS.constant),
  match(DIGIT, TOKENS.number, enter("number")),
  match(["_", LETTER], TOKENS.identifier, enter("identifier")),
];

const text: Array<GrammarRule> = [
  match("${", TOKENS.punctuation, enter("block")),
  match("$", TOKENS.variable, enter("variable")),
];

const grammar = define_grammar({
  name: "kotlin",
  states: {
    main: {
      rules: [...code, match(["{", "}"], TOKENS.punctuation), fallback()],
    },
    block: {
      rules: [
        ...code,
        match("{", TOKENS.punctuation, enter("block")),
        match("}", TOKENS.punctuation, leave()),
        fallback(),
      ],
    },
    identifier: {
      rules: [match(["_", ALNUM], TOKENS.identifier), fallback(leave())],
    },
    variable: {
      rules: [match(["_", ALNUM], TOKENS.variable), fallback(leave())],
    },
    annotation: {
      rules: [match(["_", ALNUM], TOKENS.decorator), fallback(leave())],
    },
    line_comment: {
      rules: [
        match("\n", TOKENS.comment, leave()),
        fallback({ token: TOKENS.comment }),
      ],
    },
    block_comment: {
      rules: [
        match("*/", TOKENS.comment, leave()),
        fallback({ token: TOKENS.comment }),
      ],
    },
    string: {
      rules: [
        ...text,
        match("\\", TOKENS.string, enter("escape")),
        match(['"', "\n"], TOKENS.string, leave()),
        fallback({ token: TOKENS.string }),
      ],
    },
    raw_string: {
      rules: [
        ...text,
        match('"""', TOKENS.string, leave()),
        fallback({ token: TOKENS.string }),
      ],
    },
    escape: { rules: [fallback({ token: TOKENS.string, exit: true })] },
    number: {
      rules: [
        match(["_", ".", "x", "f", "L", DIGIT], TOKENS.number),
        fallback(leave()),
      ],
    },
  },
});

export const tokenize = create_language(compile(grammar), [
  tag(promote_pascal_case("identifier", "class_name"), ["class_name"]),
  tag(
    promote_function_calls(
      "identifier",
      "function",
      { plain: true, generic_fn: true },
      { trivia: ["comment"] },
    ),
    ["function"],
  ),
]);

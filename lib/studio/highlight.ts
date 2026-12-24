export type TokenKind = "comment" | "string" | "keyword" | "name" | "plain";

export interface Token {
  kind: TokenKind;
  text: string;
}

/** One group for each kind, in the order of `kinds`. */
const RULES: Record<"python" | "json", { pattern: RegExp; kinds: TokenKind[] }> = {
  python: {
    pattern:
      /(#[^\n]*)|("""[\s\S]*?(?<!\\)"""|"(?:\\.|[^"\\\n])*")|\b(import|from|class|def|return|if|for|in|not|break|try|except|True|False|None)\b|((?<=\bdef |\bclass )\w+)/g,
    kinds: ["comment", "string", "keyword", "name"],
  },
  json: {
    pattern: /("(?:\\.|[^"\\])*"(?=:))|("(?:\\.|[^"\\])*")|(\b(?:true|false|null)\b|-?\b\d+\b)/g,
    kinds: ["name", "string", "keyword"],
  },
};

/** Splits exported code into parts to colour. It only has to read the code this folder writes. */
export function highlight(code: string, language: "python" | "json"): Token[] {
  const { pattern, kinds } = RULES[language];
  const tokens: Token[] = [];
  let last = 0;
  for (const match of code.matchAll(pattern)) {
    if (match.index > last) tokens.push({ kind: "plain", text: code.slice(last, match.index) });
    tokens.push({ kind: kinds[match.slice(1).findIndex((group) => group !== undefined)], text: match[0] });
    last = match.index + match[0].length;
  }
  if (last < code.length) tokens.push({ kind: "plain", text: code.slice(last) });
  return tokens;
}

/** Words a generated function must not be called: Python's own, and the names the generated file uses. */
const TAKEN = new Set(
  `False None True and as assert async await break class continue def del elif else except finally for from global if
  import in is lambda nonlocal not or pass raise return try while with match case type
  all any ascii bin bool bytes compile dict dir eval exec exit filter float format getattr hash help hex id input int
  iter len list map max min next object open ord pow print property quit range repr reversed round set setattr slice
  sorted str sum super tuple vars zip
  annotated answer answers builder command config found graph graphrecursionerror inmemorysaver interrupt note
  operator request result state stategraph start end notes decisions typeddict`.split(/\s+/),
);

const LONGEST = 40;

/**
 * Turns any text into a plain ASCII Python name. Nothing of the text survives except a-z, 0-9 and _,
 * so a label can never add code to the file.
 */
export function pythonName(text: string, fallback: string) {
  const plain = text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, LONGEST)
    .replace(/_+$/, "");
  const name = plain || fallback;
  if (/^\d/.test(name)) return `step_${name}`;
  return TAKEN.has(name) ? `${name}_step` : name;
}

/** Hands out names and adds a number to one that is already in use. */
export function nameGiver(space = "_") {
  const used = new Set<string>();
  return (wanted: string) => {
    let name = wanted;
    for (let n = 2; used.has(name); n++) name = `${wanted}${space}${n}`;
    used.add(name);
    return name;
  };
}

/** One line, without control characters, half characters or marks that reorder text. */
const plain = (text: string) =>
  text
    .replace(/[\p{Cc}\p{Cs}\p{Zl}\p{Zp}\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069\ufeff]+/gu, " ")
    .replace(/\s+/g, " ");

/** A Python string literal. JSON escapes quotes and backslashes the way Python reads them. */
export const pythonString = (text: string) => JSON.stringify(plain(text));

export const isBlank = (text: string) => plain(text).trim() === "";

/** A docstring, broken into lines of a readable length. */
export function docstring(text: string, indent = "") {
  const lines = [""];
  for (const word of plain(text).trim().replace(/\\/g, "\\\\").replace(/"/g, '\\"').split(" ")) {
    const last = lines[lines.length - 1];
    if (last !== "" && `${indent}"""${last} ${word}"""`.length > 88) lines.push(word);
    else lines[lines.length - 1] = last === "" ? word : `${last} ${word}`;
  }
  return `"""${lines.join(`\n${indent}`)}"""`;
}

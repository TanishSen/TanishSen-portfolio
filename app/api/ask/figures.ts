const SMALL =
  "zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen".split(
    " ",
  );
const TENS = "twenty thirty forty fifty sixty seventy eighty ninety".split(" ");
const LARGE: Record<string, number> = { hundred: 100, thousand: 1_000, million: 1_000_000, billion: 1_000_000_000 };

const VALUES = new Map([...SMALL.map((word, i) => [word, i] as const), ...TENS.map((word, i) => [word, (i + 2) * 10] as const)]);
const WORD = [...VALUES.keys(), ...Object.keys(LARGE)].join("|");
/** Number words that belong together, such as "thirty-seven" or "two hundred and five". */
const SPELLED = new RegExp(`\\b(?:${WORD})(?:(?:[\\s-]+|\\s+and\\s+)(?:${WORD}))*\\b`, "gi");

function valueOf(spelled: string) {
  let total = 0;
  let part = 0;
  for (const word of spelled.toLowerCase().match(/[a-z]+/g) ?? []) {
    const value = VALUES.get(word);
    if (value !== undefined) {
      // "Twenty twenty-six" is a year. "Twenty six" is not.
      part = part >= 10 && part < 100 && value >= 10 ? part * 100 + value : part + value;
    } else if (word === "hundred") {
      part = (part || 1) * 100;
    } else if (word in LARGE) {
      total += (part || 1) * LARGE[word];
      part = 0;
    }
  }
  return total + part;
}

/** Every figure in a text, in digits or in words. "One" is left out, because it is hardly ever a figure. */
export function figuresIn(text: string): string[] {
  const inDigits = text.replace(SPELLED, (spelled) => (/^one$/i.test(spelled) ? " " : ` ${valueOf(spelled)} `));
  return inDigits.match(/\d+/g) ?? [];
}

import { expect, it } from "vitest";
import { figuresIn } from "./figures";

it.each([
  ["It took 48 hours and 3 people.", ["48", "3"]],
  ["It took forty-eight hours and three people.", ["48", "3"]],
  ["Ninety percent, or ninety five", ["90", "95"]],
  ["Two hundred and five calls", ["205"]],
  ["A hundred pages, twelve thousand words, three million readers", ["100", "12000", "3000000"]],
  ["Since twenty twenty-six, and nineteen ninety nine", ["2026", "1999"]],
  ["One of the hard parts was the one-way sync", []],
  ["Someone often attended a phone call", []],
  ["Twenty-one of them", ["21"]],
])("finds the figures in: %s", (text, figures) => {
  expect(figuresIn(text)).toEqual(figures);
});

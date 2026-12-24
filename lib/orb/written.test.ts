import { describe, expect, it } from "vitest";
import { answerLocally } from "./answer";
import { written } from "./written";

describe("written", () => {
  const { text } = answerLocally("how can I get in touch?");
  const at = text.indexOf("contact at");

  it("shows the real address where the voice says it in words", () => {
    expect(written(text, 0).text).toContain("The address is contact@tanishsen.com. The contact section");
  });

  it("keeps the highlight at the same place in the text", () => {
    expect(written(text, 5).said).toBe(5);
    const halfway = written(text, at + 10);
    expect(halfway.text.slice(0, halfway.said)).toMatch(/contact@tanishsen\.com$/);
    const done = written(text, text.length);
    expect(done.said).toBe(done.text.length);
  });

  it("leaves other answers alone", () => {
    expect(written("BackPAC is an app.", 4)).toEqual({ text: "BackPAC is an app.", said: 4 });
  });
});

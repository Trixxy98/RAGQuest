import { describe, expect, it } from "vitest";
import { tokenizeTeachingText } from "../src/teachingTokenizer.js";

describe("tokenizeTeachingText", () => {
  it("records source offsets across Unicode and paragraph breaks", () => {
    const source = "🌐 DNS\n\ncafé";
    const tokens = tokenizeTeachingText(source);

    expect(tokens).toEqual([
      { startOffset: 0, endOffset: 2 },
      { startOffset: 3, endOffset: 6 },
      { startOffset: 8, endOffset: 12 },
    ]);

    expect(
      tokens.map(({ startOffset, endOffset }) =>
        source.slice(startOffset, endOffset),
      ),
    ).toEqual(["🌐", "DNS", "café"]);
  });

  it("returns no tokens for whitespace-only text", () => {
    expect(tokenizeTeachingText(" \t\n")).toEqual([]);
  });
});
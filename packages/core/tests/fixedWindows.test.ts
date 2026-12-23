import { describe, expect, it } from "vitest";
import { getFixedWindowRanges } from "../src/fixedWindows.js";

describe("getFixedWindowRanges", () => {
  it("stops when an overlapping window reaches the end", () => {
    expect(getFixedWindowRanges(10, 4, 1)).toEqual([
      { start: 0, end: 4 },
      { start: 3, end: 7 },
      { start: 6, end: 10 },
    ]);
  });

  it("shortens the last window when fewer tokens remain", () => {
    expect(getFixedWindowRanges(9, 4, 1)).toEqual([
      { start: 0, end: 4 },
      { start: 3, end: 7 },
      { start: 6, end: 9 },
    ]);
  });

  it("returns one range when the whole document fits", () => {
    expect(getFixedWindowRanges(3, 4, 1)).toEqual([
      { start: 0, end: 3 },
    ]);
  });

  it("places windows end to end when overlap is zero", () => {
    expect(getFixedWindowRanges(8, 4, 0)).toEqual([
      { start: 0, end: 4 },
      { start: 4, end: 8 },
    ]);
  });

  it("rejects an empty document", () => {
    expect(() => getFixedWindowRanges(0, 4, 1)).toThrow(/token count/i);
  });

  it("rejects overlap equal to the window size", () => {
    expect(() => getFixedWindowRanges(10, 4, 4)).toThrow(/overlap/i);
  });

  it("rejects a configuration that would exceed the chunk limit", () => {
    expect(() => getFixedWindowRanges(1_004, 4, 3)).toThrow(/at most 1000 chunks/i);
  });
});
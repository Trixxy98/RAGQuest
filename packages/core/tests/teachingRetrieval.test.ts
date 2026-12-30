import { describe, expect, it } from "vitest";
import { buildTeachingChunks } from "../src/teachingChunks.js";
import { rankTeachingChunks } from "../src/teachingRetrieval.js";

describe("rankTeachingChunks", () => {
  it("ranks matching chunks by cosine similarity", () => {
    const chunks = buildTeachingChunks("DNS HTTP DNS DNS routers packets", 2, 0);
    const matches = rankTeachingChunks("What is DNS?", chunks, 3);

    expect(matches.map(({ chunk }) => chunk.id)).toEqual(["C2", "C1"]);
    expect(matches[0].score).toBe(1);
    expect(matches[1].score).toBeCloseTo(1 / Math.sqrt(2));
  });

  it("breaks ties by chunk ID and respects Top-K", () => {
    const chunks = buildTeachingChunks("DNS DNS DNS", 1, 0);
    const matches = rankTeachingChunks("DNS", chunks, 2);

    expect(matches.map(({ chunk }) => chunk.id)).toEqual(["C1", "C2"]);
  });

  it("returns no matches for unknown or unrelated terms", () => {
    const chunks = buildTeachingChunks("DNS hostname", 2, 0);

    expect(rankTeachingChunks("browser", chunks, 3)).toEqual([]);
    expect(rankTeachingChunks("HTTP", chunks, 3)).toEqual([]);
  });

  it("rejects invalid Top-K values", () => {
    expect(() => rankTeachingChunks("DNS", [], 0)).toThrow(/Top-K/);
    expect(() => rankTeachingChunks("DNS", [], 11)).toThrow(/Top-K/);
    expect(() => rankTeachingChunks("DNS", [], 1.5)).toThrow(/Top-K/);
  });
});
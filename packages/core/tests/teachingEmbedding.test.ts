import { describe, expect, it } from "vitest";
import { embedTeachingText } from "../src/teachingEmbedding.js";

describe("embedTeachingText", () => {
    it("normalizes term counts in vocabulary order", () => {
        const vector = embedTeachingText("DNS, DNS, DNS. HTTP HTTP HTTP HTTP.");

        expect(vector).toEqual([0.6, 0, 0, 0, 0, 0.8, 0, 0]);
    });

    it("ignores case, punctuation and words outside the vocabulary", () => {
        expect(embedTeachingText("What is DNS?")).toEqual(
            embedTeachingText("dns"),
        );
        expect(embedTeachingText("dns")).toEqual([1, 0, 0, 0, 0, 0, 0, 0]);
    });

    it("returns null when no vocabulary terms match", () => {
        expect(embedTeachingText("How does a browser work?")).toBeNull();
        expect(embedTeachingText("")).toBeNull();
    });
});
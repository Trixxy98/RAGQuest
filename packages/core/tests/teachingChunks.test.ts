import {describe, expect, it} from "vitest";
import {buildTeachingChunks} from "../src/teachingChunks.js";

describe("buildTeachingChunks", () => {
    it("maps overlapping token ranges to exact source excerpts", () => {
        const source = " DNS\n\n𠮷田 café ";

        expect(buildTeachingChunks(source, 2, 1)).toEqual([
            {
                id: "C1",
                tokenRange: {start: 0, end: 2},
                startOffset: 0,
                endOffset: 10,
                text: " DNS\n\n𠮷田 ",
            },
            {
                id: "C2",
                tokenRange: {start: 1, end: 3},
                startOffset: 6,
                endOffset: 15,
                text: "𠮷田 café ",
            },
        ]);
    });

    it("preserves the full source when chunks have no overlap", () => {
        const source = "\tDNS\n\nroutes  packets \n";
        const chunks = buildTeachingChunks(source, 1, 0);

        expect(chunks.map((chunk) => chunk.text).join("")).toBe(source);
    });

    it("rejects a source containing only whitespace", () => {
        expect(() => buildTeachingChunks(" \n\t", 2, 1)).toThrow(/token count/i);
    });
});
import {getFixedWindowRanges, type TokenRange} from "./fixedWindows.js";
import {tokenizeTeachingText} from "./teachingTokenizer.js";

export type TeachingChunk = {
    readonly id: string;
    readonly tokenRange: TokenRange;
    readonly startOffset: number;
    readonly endOffset: number;
    readonly text: string;
};

export function buildTeachingChunks(
    source: string,
    size: number,
    overlap: number,
): readonly TeachingChunk[] {
    const tokens = tokenizeTeachingText(source);
    const ranges = getFixedWindowRanges(tokens.length, size, overlap);

    return ranges.map((range, index) => {
        const startOffset = 
            range.start === 0 ? 0 : tokens[range.start].startOffset;

        const endOffset = 
            range.end === tokens.length ? source.length : tokens[range.end].startOffset;

        return {
            id: `C${index + 1}`,
            tokenRange: range,
            startOffset,
            endOffset,
            text: source.slice(startOffset, endOffset),
        };
    });
}
export type TokenRange = {
    readonly start: number;
    readonly end: number;
};

const MAX_DOCUMENT_TOKENS = 100_000;
const MAX_WINDOW_SIZE = 512;
const MAX_CHUNKS_PER_RUN = 1_000;

export function getFixedWindowRanges(
    tokenCount: number, 
    size: number,
    overlap: number,
): TokenRange[] {
    if (
        !Number.isSafeInteger(tokenCount) ||
        tokenCount < 1 ||
        tokenCount > MAX_DOCUMENT_TOKENS
    ) {
        throw new RangeError(`Token count must be from 1 to ${MAX_DOCUMENT_TOKENS}.`);
    }

    if (!Number.isSafeInteger(size) || size < 1 || size > MAX_WINDOW_SIZE) {
        throw new RangeError(`Window size must be from 1 to ${MAX_WINDOW_SIZE}.`);
    }

    if (!Number.isSafeInteger(overlap) || overlap < 0 || overlap >= size) {
        throw new RangeError("Overlap must be nonnegative and smaller than the window size.");
    }

    const stride = size - overlap;
    const chunkCount = 1 + Math.ceil(Math.max(0, tokenCount - size) / stride);

    if (chunkCount > MAX_CHUNKS_PER_RUN) {
        throw new RangeError(`A run may produce at most ${MAX_CHUNKS_PER_RUN} chunks.`);
    }

    const ranges: TokenRange[] = [];

    for (let start = 0; start < tokenCount; start += stride) {
        const end = Math.min(start + size, tokenCount);
        ranges.push({start, end});

        if (end === tokenCount) {
            break;
        }
    }

    return ranges;
}
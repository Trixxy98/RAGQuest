import type {TeachingChunk} from "@ragquest/core";

type ChunkExcerptProps = {
    chunk: TeachingChunk;
    previousChunk?: TeachingChunk;
    nextChunk?: TeachingChunk;
};

export function ChunkExcerpt({
    chunk,
    previousChunk,
    nextChunk,
}: ChunkExcerptProps) {
    const previousOverlap = previousChunk
        ? Math.max(0, previousChunk.tokenRange.end - chunk.tokenRange.start)
        : 0;

    const nextOverlap = nextChunk
        ? Math.max(0, chunk.tokenRange.end - nextChunk.tokenRange.start)
        : 0;

    const prefixEnd = previousChunk
        ? Math.max(0, previousChunk.endOffset - chunk.startOffset)
        : 0;

    const suffixStart = nextChunk
        ? Math.max(prefixEnd, nextChunk.startOffset - chunk.startOffset)
        : chunk.text.length;

    return (
        <>
            <p style={{whiteSpace: "pre-wrap"}}>
                {prefixEnd > 0 && <mark>{chunk.text.slice(0, prefixEnd)}</mark>}
                {chunk.text.slice(prefixEnd, suffixStart)}
                {suffixStart < chunk.text.length && (
                <mark>{chunk.text.slice(suffixStart)}</mark>
                )}
            </p>

            {(previousOverlap > 0 || nextOverlap > 0) && (
                <p>
                    Shared tokens: {previousOverlap} with previous, {nextOverlap} with next.
                </p>
            )}
        </>
    );
}
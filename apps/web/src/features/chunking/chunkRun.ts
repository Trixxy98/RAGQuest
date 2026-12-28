import { buildTeachingChunks } from "@ragquest/core";

export function createChunkRun(source: string, size: number, overlap: number) {
    return {
        source,
        size,
        overlap,
        chunks: buildTeachingChunks(source, size, overlap),
    };
}

export type ChunkRun = ReturnType<typeof createChunkRun>;

export function summarizeRun(run: ChunkRun) {
    const chunkCount = run.chunks.length;
    const tokenOccurances = run.chunks.reduce(
        (total, {tokenRange}) => total + tokenRange.end - tokenRange.start,
        0,
    );
    const sourceTokenCount = run.chunks.at(-1)?.tokenRange.end ?? 0;

    return {
        chunkCount,
        averageSize: chunkCount === 0 ? 0 : tokenOccurances / chunkCount,
        duplicateTokens: tokenOccurances - sourceTokenCount,
    };
}
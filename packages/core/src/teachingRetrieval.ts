import type { TeachingChunk } from "./teachingChunks.js";
import { embedTeachingText } from "./teachingEmbedding.js";

export type TeachingMatch = {
    readonly chunk: TeachingChunk;
    readonly score: number;
};

export function rankTeachingChunks(
    question: string,
    chunks: readonly TeachingChunk[],
    topK: number,
): TeachingMatch[] {
    if (!Number.isInteger(topK) || topK < 1 || topK > 10) {
        throw new RangeError("Top-K must be an integer from 1 to 10.");
    }

    const queryVector = embedTeachingText(question);
    if (!queryVector) return[];

    const matches: TeachingMatch[] = [];

    for (const chunk of chunks) {
        const chunkVector = embedTeachingText(chunk.text);
        if (!chunkVector) continue;

        const score = queryVector.reduce(
            (sum, value, index) => sum + value * chunkVector[index],
            0,
        );

        if (score > 0) {
            matches.push({chunk, score});
        }
    }

    matches.sort((a, b) => 
        b.score - a.score || 
        a.chunk.id.localeCompare(b.chunk.id, "en", {numeric: true}),
    );

    return matches.slice(0, topK);
}
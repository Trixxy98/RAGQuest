export const TEACHING_VOCABULARY = [
    "dns",
    "hostname",
    "address",
    "routers",
    "packets",
    "http",
    "request",
    "response",
] as const;

export function embedTeachingText(text: string): readonly number[] | null {
    const counts = TEACHING_VOCABULARY.map(() => 0);

    for (const match of text.toLowerCase().matchAll(/[a-z]+/g)) {
        const word = match[0];
        const index = TEACHING_VOCABULARY.findIndex((term) => term === word);

        if (index >= 0) {
            counts[index] += 1;
        }
    }

    const magnitude = Math.sqrt(
        counts.reduce((sum, count) => sum + count * count, 0),
    );

    if (magnitude === 0) {
        return null;
    }

    return counts.map((count) => count / magnitude);
}
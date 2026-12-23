export type SourceToken = {
    readonly startOffset: number;
    readonly endOffset: number;
};

export function tokenizeTeachingText(source: string): SourceToken[] {
    const tokens: SourceToken[] = [];

    for (const match of source.matchAll(/\S+/gu)) {
        const startOffset = match.index;
        const endOffset = startOffset + match[0].length;

        tokens.push({startOffset, endOffset});
    }

    return tokens;
}
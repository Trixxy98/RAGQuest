import { summarizeRun, type ChunkRun } from "./chunkRun";

export function RunComparison({
    previous,
    current,
}: {
    previous: ChunkRun;
    current: ChunkRun;
}) {
    const before = summarizeRun(previous);
    const after = summarizeRun(current);

    const rows = [
        ["Window size (tokens)", previous.size, current.size],
        ["Overlap (tokens)", previous.overlap, current.overlap],
        ["Chunk count", before.chunkCount, after.chunkCount],
        ["Average chunk size (tokens)", before.averageSize.toFixed(1), after.averageSize.toFixed(1)],
        ["Duplicated token occurrences", before.duplicateTokens, after.duplicateTokens],
    ] as const;

    return (
        <table>
            <caption>Compare chunking runs</caption>
            <thead>
                <tr>
                    <th scope="col">Metric</th>
                    <th scope="col">Previous run</th>
                    <th scope="col">Current run</th>
                </tr>
            </thead>
            <tbody>
            {rows.map(([label, previousValue, currentValue]) => (
                <tr key={label}>
                <th scope="row">{label}</th>
                <td>{previousValue}</td>
                <td>{currentValue}</td>
                </tr>
            ))}
            </tbody>
        </table>
    );
}
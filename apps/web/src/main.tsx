import {useState, type FormEvent} from "react";
import {createRoot} from "react-dom/client";
import {networkingLesson} from "./demo/networkingLesson";
import { buildTeachingChunks } from "@ragquest/core";
import { ChunkExcerpt } from "./features/chunking/ChunkExcerpt";

const INITIAL_SIZE = 16;
const INITIAL_OVERLAP = 4;

function createChunkRun(source: string, size: number, overlap: number) {
    return {
        source,
        size,
        overlap,
        chunks: buildTeachingChunks(source, size, overlap),
    };
}

type ChunkRun = ReturnType<typeof createChunkRun>;

function summarizeRun(run: ChunkRun) {
    const chunkCount = run.chunks.length;
    const tokenOccurrences = run.chunks.reduce(
        (total, {tokenRange}) => total + tokenRange.end - tokenRange.start,
        0,
    );
    const sourceTokenCount = run.chunks.at(-1)?.tokenRange.end ?? 0;

    return {
        chunkCount,
        averageSize: chunkCount === 0 ? 0 : tokenOccurrences / chunkCount,
        duplicateTokens: tokenOccurrences - sourceTokenCount,
    };
}

function RunComparison({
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
                        <th>{previousValue}</th>
                        <th>{currentValue}</th>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}

function App() {
    const [runs, setRuns] = useState<{
        current: ChunkRun;
        previous: ChunkRun | null;
    }>(() => ({
        current: createChunkRun(networkingLesson.text, INITIAL_SIZE, INITIAL_OVERLAP),
        previous: null,
    }));

    const {current: run, previous: previousRun} = runs;

    const [inspectedRun, setInspectedRun] = useState<"current" | "previous">(
        "current",
    );

    const displayedRun =
        inspectedRun === "previous" && previousRun ? previousRun : run;

    const [error, setError] = useState<string | null>(null);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        const source = formData.get("source");

        if (typeof source !== "string" || source.trim() === "") {
            setError("Enter or paste a document before running chunking.");
            return;
        }
        const size = Number(formData.get("size"));
        const overlap = Number(formData.get("overlap"));

        try {
            const nextRun = createChunkRun(source,size, overlap);

            setRuns(({current}) => ({
                current: nextRun,
                previous: current.source === source ? current : null,
            }));

            setInspectedRun("current");

            setError(null);
        } catch (error) {
            if (!(error instanceof RangeError)) {
                throw error;
            }

            setError(error.message);
        }
    }
    return (
        <main>
            <h1>RAGQuest</h1>

            <section aria-labelledby="document-library-heading">
                <h2 id="document-library-heading">Document Library</h2>

                <label htmlFor="source-text">Document text</label>
                <textarea
                 id="source-text"
                 name="source"
                 form="chunking-form"
                 rows={8}
                 defaultValue={networkingLesson.text}
                 />

                 <details>
                    <summary>Source used for displayed chunks</summary>
                    <p style={{whiteSpace: "pre-wrap"}}>{displayedRun.source}</p>
                 </details>
            </section>
            <section aria-labelledby="chunking-factory-heading">
                <h2 id="chunking-factory-heading">Chunking Factory</h2>
                <form id="chunking-form" onSubmit={handleSubmit}>
                    <p>
                        <label htmlFor="chunk-size">Window size (tokens)</label>{" "}
                        <input
                        id="chunk-size"
                        name="size"
                        type="number"
                        min={16}
                        max={512}
                        step={1}
                        defaultValue={INITIAL_SIZE}
                        required
                        />
                    </p>

                    <p>
                        <label htmlFor="chunk-overlap">Overlap (tokens)</label>{" "}
                        <input
                        id="chunk-overlap"
                        name="overlap"
                        type="number"
                        min={0}
                        step={1}
                        defaultValue={INITIAL_OVERLAP}
                        required
                        />
                    </p>

                    <button type="submit">Run chunking</button>
                    </form>

                    {error && <p role="alert">{error}</p>}

                    <p>
                    Teaching tokenizer (whitespace-based). Last successful run: window size{" "}
                    {run.size} tokens, overlap {run.overlap} tokens.
                    {previousRun && <RunComparison previous={previousRun} current={run}/>}
                    </p>

                    {previousRun && (
                        <fieldset>
                            <legend>Inspect chunks from</legend>

                            <label>
                                <input
                                 type="radio"
                                 name="inspected-run"
                                 checked={inspectedRun === "previous"}
                                 onChange={() => setInspectedRun("previous")}
                                 />
                                 Previous Run
                            </label>

                            <label>
                                <input
                                 type="radio"
                                 name="inspected-run"
                                 checked={inspectedRun === "current"}
                                 onChange={() => setInspectedRun("current")}/>
                                 Current run
                            </label>

                            <p>
                                Window size: {displayedRun.size} tokens.
                                Overlap: {displayedRun.overlap} tokens.
                            </p>
                        </fieldset>
                    )}
                <ul>
                    {displayedRun.chunks.map((chunk, index) => (
                        <li key={chunk.id}>
                            <h3>Chunk {chunk.id}</h3>
                            <dl>
                                <dt>Token range</dt>
                                <dd>[{chunk.tokenRange.start}, {chunk.tokenRange.end})</dd>
                                <dt>Source offsets (UTF-16)</dt>
                                <dd>[{chunk.startOffset}, {chunk.endOffset})</dd>
                            </dl>
                            <ChunkExcerpt
                                chunk={chunk}
                                previousChunk={displayedRun.chunks[index - 1]}
                                nextChunk={displayedRun.chunks[index + 1]}
                            />
                        </li>
                    ))}
                </ul>
            </section>
        </main>
    );
}

const container = document.getElementById("root");

if (!container) {
    throw new Error("Missing React mount element with id 'root'.");
}

createRoot(container).render(<App />);
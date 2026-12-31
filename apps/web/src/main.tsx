import {useEffect, useState, type FormEvent} from "react";
import {createRoot} from "react-dom/client";
import {networkingLesson} from "./demo/networkingLesson";
import { ChunkExcerpt } from "./features/chunking/ChunkExcerpt";
import { createChunkRun, type ChunkRun } from "./features/chunking/chunkRun";
import {RunComparison} from "./features/chunking/RunComparison";
import { SourceInspector } from "./features/chunking/SourceInspector";
import { TownMap } from "./game/TownMap";
import { EmbeddingLab } from "./features/embedding/EmbeddingLab";
import { RetrievalCenter } from "./features/retrieval/RetrievalCenter";

const INITIAL_SIZE = 16;
const INITIAL_OVERLAP = 4;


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

    const [replayCount, setReplayCount] = useState<number | null>(null);

    const totalChunks = displayedRun.chunks.length;
    const visibleCount = replayCount ?? totalChunks;

    const [isPlaying, setIsPlaying] = useState(false);

    const [playbackSpeed, setPlaybackSpeed] = useState(1);
    const delayMs = 1000 / playbackSpeed;

    useEffect(() => {
        if (!isPlaying || visibleCount >= totalChunks) return;

        const timer = window.setTimeout(() => {
            const nextCount = visibleCount + 1;
            setReplayCount(nextCount);

            if (nextCount === totalChunks) {
                setIsPlaying(false);
            }
        }, delayMs);

        return () => window.clearTimeout(timer);
    }, [isPlaying, visibleCount, totalChunks, delayMs]);

    const [error, setError] = useState<string | null>(null);

    function inspectRun(selection: "current" | "previous") {
        setInspectedRun(selection);
        setIsPlaying(false);
        setReplayCount(null);
    }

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
            setIsPlaying(false);
            setReplayCount(null);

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
            <TownMap progress={totalChunks === 0 ? 0 : visibleCount / totalChunks} />

            <section aria-labelledby="document-library-heading">
                <h2 id="document-library-heading" tabIndex={-1}>Document Library</h2>

                <label htmlFor="source-text">Document text</label>
                <textarea
                 id="source-text"
                 name="source"
                 form="chunking-form"
                 rows={8}
                 defaultValue={networkingLesson.text}
                 />

                 <SourceInspector run={displayedRun} />
            </section>
            <section aria-labelledby="chunking-factory-heading">
                <h2 id="chunking-factory-heading" tabIndex={-1}>Chunking Factory</h2>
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
                    </p>

                    {previousRun && <RunComparison previous={previousRun} current={run} />}

                    {previousRun && (
                        <fieldset>
                            <legend>Inspect chunks from</legend>

                            <label>
                                <input
                                 type="radio"
                                 name="inspected-run"
                                 checked={inspectedRun === "previous"}
                                 onChange={() => inspectRun("previous")}
                                 />
                                 Previous Run
                            </label>

                            <label>
                                <input
                                 type="radio"
                                 name="inspected-run"
                                 checked={inspectedRun === "current"}
                                 onChange={() => inspectRun("current")}/>
                                 Current run
                            </label>

                            <p>
                                Window size: {displayedRun.size} tokens.
                                Overlap: {displayedRun.overlap} tokens.
                            </p>
                        </fieldset>
                    )}

                        <div role="group" aria-label="Chunk playback">
                        <button
                            type="button"
                            onClick={() => {
                            setIsPlaying(false);
                            setReplayCount(1);
                            }}
                        >
                            Replay from first chunk
                        </button>{" "}

                        <button
                            type="button"
                            disabled={totalChunks <= 1}
                            onClick={() => {
                            if (!isPlaying && visibleCount === totalChunks) {
                                setReplayCount(1);
                            }
                            setIsPlaying(!isPlaying);
                            }}
                        >
                            {isPlaying ? "Pause" : "Play"}
                        </button>{" "}

                        <button
                            type="button"
                            disabled={isPlaying || visibleCount >= totalChunks}
                            onClick={() => setReplayCount(visibleCount + 1)}
                        >
                            Next chunk
                        </button>{" "}

                        <button
                            type="button"
                            disabled={visibleCount >= totalChunks}
                            onClick={() => {
                            setIsPlaying(false);
                            setReplayCount(null);
                            }}
                        >
                            Show all
                        </button>
                        
                        <label htmlFor="playback-speed">Playback speed</label>{" "}
                        <select
                            id="playback-speed"
                            value={playbackSpeed}
                            onChange={(event) => setPlaybackSpeed(Number(event.currentTarget.value))}>
                            <option value={0.5}>0.5x</option>
                            <option value={1}>1x</option>
                            <option value={2}>2x</option>
                        </select>
                        <p role="status">
                            Showing {visibleCount} of {totalChunks} chunks.
                        </p>
                        </div>
                <ul>
                    {displayedRun.chunks.slice(0, visibleCount).map((chunk, index) => (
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
            <EmbeddingLab chunks={displayedRun.chunks} />
            <RetrievalCenter chunks={displayedRun.chunks} />
        </main>
    );
}

const container = document.getElementById("root");

if (!container) {
    throw new Error("Missing React mount element with id 'root'.");
}

createRoot(container).render(<App />);
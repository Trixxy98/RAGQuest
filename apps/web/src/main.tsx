import {useState, type FormEvent} from "react";
import {createRoot} from "react-dom/client";
import {networkingLesson} from "./demo/networkingLesson";
import { buildTeachingChunks } from "@ragquest/core";
import { ChunkExcerpt } from "./features/chunking/ChunkExcerpt";

const INITIAL_SIZE = 16;
const INITIAL_OVERLAP = 4;

function createChunkRun(size: number, overlap: number) {
    return {
        size,
        overlap,
        chunks: buildTeachingChunks(networkingLesson.text, size, overlap),
    };
}

function App() {
    const [run, setRun] = useState(() => 
        createChunkRun(INITIAL_SIZE, INITIAL_OVERLAP),
    );
    const [error, setError] = useState<string | null>(null);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const formData = new FormData(event.currentTarget);
        const size = Number(formData.get("size"));
        const overlap = Number(formData.get("overlap"));

        try {
            setRun(createChunkRun(size, overlap));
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

                <article>
                    <h3>{networkingLesson.title}</h3>
                    <p style={{whiteSpace: "pre-wrap"}}>{networkingLesson.text}</p>
                </article>
            </section>
            <section aria-labelledby="chunking-factory-heading">
                <h2 id="chunking-factory-heading">Chunking Factory</h2>
                <form onSubmit={handleSubmit}>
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
                <ul>
                    {run.chunks.map((chunk, index) => (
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
                                previousChunk={run.chunks[index - 1]}
                                nextChunk={run.chunks[index + 1]}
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
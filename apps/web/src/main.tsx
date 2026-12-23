import {createRoot} from "react-dom/client";
import {networkingLesson} from "./demo/networkingLesson";
import { buildTeachingChunks } from "@ragquest/core";

const chunkSize = 16;
const chunkOverlap = 4;
const lessonChunks = buildTeachingChunks(
    networkingLesson.text,
    chunkSize,
    chunkOverlap,
);

function App() {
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
                <p>
                    Teaching tokenizer (whitespace-based). Window size: {chunkSize} tokens.
                    Overlap: {chunkOverlap} tokens.
                </p>

                <ul>
                    {lessonChunks.map((chunk) => (
                        <li key={chunk.id}>
                            <h3>Chunk {chunk.id}</h3>
                            <dl>
                                <dt>Token range</dt>
                                <dd>[{chunk.tokenRange.start}, {chunk.tokenRange.end})</dd>
                                <dt>Source offsets (UTF-16)</dt>
                                <dd>[{chunk.startOffset}, {chunk.endOffset})</dd>
                            </dl>
                            <p style={{whiteSpace: "pre-wrap"}}>{chunk.text}</p>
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
import {useState} from "react";
import type { ChunkRun } from "./chunkRun";

export function SourceInspector({run}: {run: ChunkRun}) {
    const [selectedId, setSelectedId] = useState("");
    const selectedChunk = run.chunks.find((chunk) => chunk.id === selectedId);

    return (
        <details>
            <summary>Source used for displayed chunks</summary>

            <label htmlFor="source-chunk">Higlight a chunk</label>{" "}
            <select
             id="source-chunk"
             value={selectedChunk?.id ?? ""}
             onChange={(event) => setSelectedId(event.currentTarget.value)}
             >
                <option value="">Full document</option>
                {run.chunks.map((chunk) => (
                    <option key={chunk.id} value={chunk.id}>
                        {chunk.id} - tokens [{chunk.tokenRange.start}, {chunk.tokenRange.end}]
                    </option>
                ))}
            </select>

            <p style={{whiteSpace: "pre-wrap"}}>
                {selectedChunk ? (
                    <>
                    {run.source.slice(0, selectedChunk.startOffset)}
                    <mark>
                        {run.source.slice(selectedChunk.startOffset, selectedChunk.endOffset)}
                    </mark>
                    {run.source.slice(selectedChunk.endOffset)}
                    </>
                ) : (
                    run.source
                )}
            </p>
        </details>
    );
}
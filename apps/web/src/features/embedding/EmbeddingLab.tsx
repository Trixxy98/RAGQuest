import { useState } from "react";
import type { TeachingChunk } from "@ragquest/core";
import {
    embedTeachingText,
    TEACHING_VOCABULARY,
} from "@ragquest/core/teaching-embedding";

export function EmbeddingLab({chunks}: {chunks: readonly TeachingChunk[] }) {
    const [selectedId, setSelectedId] = useState("C1");
    const chunk = chunks.find((item) => item.id === selectedId) ?? chunks[0];

    if (!chunk) return null;

    const vector = embedTeachingText(chunk.text);

    return(
        <section className="embedding-lab" aria-labelledby="embedding-lab-heading">
            <h2 id="embedding-lab-heading">Embedding Laboratory</h2>
            <p>
                Teaching mode · {TEACHING_VOCABULARY.length} dimensions.
                Each dimension represents one vocabulary term.
                This method does not recognize synonyms.
            </p>

            <label htmlFor="embedding-chunk">Inspect chunk</label>{" "}
            <select
                id="embedding-chunk"
                value={chunk.id}
                onChange={(event) => setSelectedId(event.currentTarget.value)}
                >
                {chunks.map((item) => (
                    <option key={item.id} value={item.id}>
                        {item.id}
                    </option>
                ))}
            </select>

            <p style={{whiteSpace: "pre-wrap"}}>{chunk.text}</p>

            {vector ? (
                <table>
                    <caption>Normalized vector for {chunk.id}</caption>
                    <thead>
                        <tr>
                            <th scope="col">Term</th>
                            <th scope="col">Value</th>
                        </tr>
                    </thead>
                    <tbody>
                        {TEACHING_VOCABULARY.map((term, index) => (
                            <tr key={term}>
                                <th scope="row">{term}</th>
                                <td>{vector[index].toFixed(3)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            ) : (
                <p>No vocabulary terms found in this chunk. No vector was produced.</p>
            )}
        </section>
    )
}
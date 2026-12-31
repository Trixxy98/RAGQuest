import {useState, type FormEvent} from "react";
import type {TeachingChunk} from "@ragquest/core";
import {
    rankTeachingChunks,
    type TeachingMatch,
} from "@ragquest/core/teaching-retrieval";

type SearchResult = {
    readonly chunks: readonly TeachingChunk[];
    readonly question: string;
    readonly topK: number;
    readonly matches: readonly TeachingMatch[];
};

export function RetrievalCenter({chunks}: {chunks: readonly TeachingChunk[] }) {
    const [result, setResult] = useState<SearchResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    const activeResult = result?.chunks === chunks ? result : null;

    function handleSearch(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        const data = new FormData(event.currentTarget);
        const question = String(data.get("question") ?? "").trim();
        const topK = Number(data.get("topK"));

        if (!question) {
            setError("Enter a question before searching.");
            return;
        }

        const matches = rankTeachingChunks(question, chunks, topK);
        setResult({ chunks, question, topK, matches });
        setError(null);
    }

    return (
            <section className="retrieval-center" aria-labelledby="retrieval-heading">
                <h2 id="retrieval-heading">Retrieval Center</h2>
                <p>
                    Teaching mode · Matches use the vocabulary in the Embedding Laboratory.
                    Similarity measures how closely vectors match. It does not predict
                    whether an answer is correct.
                </p>

                <form onSubmit={handleSearch}>
                    <p>
                        <label htmlFor="retrieval-question">Question</label>{" "}
                        <input 
                            id="retrieval-question"
                            name="question"
                            type="text"
                            defaultValue="What is DNS?"
                            required
                        />
                    </p>

                    <p>
                        <label htmlFor="retrieval-top-k">Top-K</label>{" "}
                        <input 
                            id="retrieval-top-k"
                            name="topK"
                            type="number"
                            min={1}
                            max={10}
                            step={1}
                            defaultValue={3}
                            required
                        />
                    </p>

                    <button type="submit">Search chunks</button>
                </form>

                {error && <p role="alert">{error}</p>}

                {activeResult && (
                    <>
                        <p role="status">
                            {activeResult.matches.length} matches for “{activeResult.question}”
                            {" "}(Top-K: {activeResult.topK}).
                        </p>

                        {activeResult.matches.length === 0 ? (
                            <p>No matching terms. Try DNS, hostname, HTTP or request.</p>
                        ) : (
                            <ol>
                            {activeResult.matches.map(({ chunk, score }) => (
                                <li key={chunk.id}>
                                <h3>{chunk.id} · Similarity {score.toFixed(3)}</h3>
                                <p style={{ whiteSpace: "pre-wrap" }}>{chunk.text}</p>
                                </li>
                            ))}
                            </ol>
                        )}
                    </>
                )}
            </section>
        );
    }

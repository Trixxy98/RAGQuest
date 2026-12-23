import {createRoot} from "react-dom/client";
import {networkingLesson} from "./demo/networkingLesson";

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
        </main>
    );
}

const container = document.getElementById("root");

if (!container) {
    throw new Error("Missing React mount element with id 'root'.");
}

createRoot(container).render(<App />);
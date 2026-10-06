# llm/prompts

Versioned prompt templates. Kept separate from code so they can be reviewed and tuned.

| Template | Purpose |
|---|---|
| `explain-document` | Plain-language explanation of a single document |
| `explain-lab-values` | Explain each lab value vs. its reference range |
| `glossary` | Define medical terms found in the text |
| `rag-answer` | Answer a question using only the provided sources, with citations |
| `classify-document` | Constrained output: document type |
| `extract-body-regions` | Constrained output: list of body region ids |
| `summarize-section` | Map step for long documents |

Each template declares: version, input variables, expected output format, target language (follows the UI language).

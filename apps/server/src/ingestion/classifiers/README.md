# ingestion/classifiers

Adds meaning to parsed documents.

## Document type classifier

Assigns one of: `lab_report`, `imaging_report`, `imaging_study`, `prescription`, `discharge_letter`, `specialist_visit`, `vaccination`, `invoice`, `other`.

Strategy:
1. Rule-based keywords and layout hints (fast, deterministic).
2. Fallback to the local LLM with a constrained output prompt when rules are uncertain.

## Body region tagger

Maps a document to one or more regions from the shared body ontology (`packages/body-ontology`).

Sources of evidence:
- DICOM `BodyPartExamined` tag
- Anatomical terms in text (dictionary of synonyms, multi-language)
- Specialty of the visit (e.g. cardiology → heart)
- LLM extraction as fallback

Each tag stores a confidence score and its source; the user can confirm or correct it in the UI.

## Metadata extractor

Extracts exam date, facility, doctor, and lab values (name, value, unit, reference range).

# ingestion/parsers

One parser per supported format. All parsers return the same shape: `{ text, pages[], metadata, images[] }`.

| Parser | Formats | Notes |
|---|---|---|
| `pdf` | PDF with text layer | PyMuPDF / Docling; falls back to OCR if a page has no text |
| `image-ocr` | JPG, PNG, HEIC, TIFF, scanned PDF pages | PaddleOCR (Tesseract fallback); multi-language |
| `docx` | Word documents | python-docx; discharge letters, reports |
| `dicom` | `.dcm` medical imaging | pydicom; reads DICOM tags (modality, body part examined, study date); generates preview |
| `fhir` | FHIR JSON bundles | fhir.resources; exports from hospital/patient portals |
| `hl7` | HL7 v2 messages | python-hl7; lab results |
| `csv` | Wearable / lab exports | Optional, later phase |

## Adding a parser

Each parser declares the mime types it handles and is registered in a central registry used by the pipeline.

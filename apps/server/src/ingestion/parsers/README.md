# ingestion/parsers

One parser per supported format. All parsers return the same shape: `{ text, pages[], metadata, images[] }`.

| Parser | Formats | Notes |
|---|---|---|
| `pdf` | PDF with text layer | Falls back to OCR if a page has no text |
| `image-ocr` | JPG, PNG, HEIC, TIFF, scanned PDF pages | Tesseract; multi-language |
| `docx` | Word documents | Discharge letters, reports |
| `dicom` | `.dcm` medical imaging | Reads DICOM tags (modality, body part examined, study date); generates preview |
| `fhir` | FHIR JSON bundles | Exports from hospital/patient portals |
| `hl7` | HL7 v2 messages | Lab results |
| `csv` | Wearable / lab exports | Optional, later phase |

## Adding a parser

Each parser declares the mime types it handles and is registered in a central registry used by the pipeline.

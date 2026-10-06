# packages/body-ontology

Hierarchical definition of body regions and organ systems.

## Content

- `regions` – tree of regions with stable ids, e.g.
  `head > eye > left-eye`, `thorax > heart`, `lower-limb > knee > right-knee`
- `systems` – cardiovascular, respiratory, digestive, nervous, musculoskeletal, endocrine, urinary, reproductive, skin, immune/blood
- `synonyms` – multi-language terms mapped to region ids (e.g. "ginocchio", "knee", "patella" → `knee`)
- `specialties` – medical specialty → default regions/systems (e.g. cardiology → `heart`)
- `dicom-mapping` – DICOM `BodyPartExamined` values → region ids
- Optional mapping to standard codes (SNOMED CT body structure, FMA) for interoperability

Region ids must match the path ids in the body-map SVGs.

# features/body-map

Interactive map of the human body linking each part to its documents.

## UI

- Front and back views of the body (SVG from `public/assets/body-map/`)
- Hover a region → name and document count
- Click a region → zoom into sub-regions and open a side panel with its documents (timeline order)
- Color intensity by number of documents or by recency
- Toggle **anatomical** view vs. **systems** view (cardiovascular, respiratory…)
- "Unassigned" bucket for documents without a region, with quick tagging
- Drag a document onto a region to tag it manually

## Accessibility

Every region is also reachable from a keyboard-navigable tree list.

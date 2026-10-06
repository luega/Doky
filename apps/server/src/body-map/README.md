# body-map

Connects documents to an anatomical map of the human body.

## Concepts

- **Body region** – a node in a hierarchical ontology (e.g. `lower-limb > knee > left-knee`), defined in `packages/body-ontology`.
- **Laterality** – left / right / bilateral where relevant.
- **Systems** – alternative grouping (cardiovascular, respiratory, nervous…) for documents that are not tied to a single location (e.g. blood tests).

## Features

- Aggregate document counts per region (including child regions).
- Return documents for a region, ordered by date.
- Manual tagging and correction of regions by the user.
- "Heat" information: most recent document date per region, to show areas with recent activity.

## Planned files

- `service` – region queries and aggregation
- `mapping` – link/unlink documents to regions

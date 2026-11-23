import { randomUUID } from "node:crypto";
import type { Kysely } from "kysely";
import type { FhirResource } from "fhir/r4.js";
import type { DB } from "../db/index.js";

export async function createResource<T extends FhirResource>(
  trx: Kysely<DB>,
  memberId: string,
  sourceId: string,
  resource: T,
): Promise<T & { id: string }> {
  const id = randomUUID();
  const row = await trx
    .insertInto("appPublic.fhirResources")
    .values({
      id,
      memberId,
      sourceId,
      resourceType: resource.resourceType,
      fhirId: id,
      resource: JSON.stringify({ ...resource, id }),
    })
    .returning("resource")
    .executeTakeFirstOrThrow();
  return row.resource as unknown as T & { id: string };
}

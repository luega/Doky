--! Previous: -
--! Hash: sha1:ee32027e3ee239e96c5c58ff7ea08d14a1c5748f

-- Schemas:
--   app_public  read through GraphQL (and tRPC)
--   app_hidden  tRPC only, not in GraphQL
--   app_private server code only: secrets
--   public      extensions only
--
-- Order: tables, foreign keys, indexes and comments

------------------------------------------------------------------------------
CREATE EXTENSION IF NOT EXISTS vector WITH SCHEMA public;

CREATE SCHEMA app_public;
CREATE SCHEMA app_hidden;
CREATE SCHEMA app_private;

-- Enums used by app_public tables live there too, so GraphQL can show them.
CREATE TYPE app_public.member_role AS ENUM ('admin', 'member');
CREATE TYPE app_public.source_kind AS ENUM ('fhir_server', 'wearable', 'agent', 'document_upload');

------------------------------------------------------------------------------
-- TABLES

-- app_public: members, sources and health data

CREATE TABLE app_public.members (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL,
    -- NULL for a member who does not log in (e.g. a child whose data a parent manages).
    user_id         UUID UNIQUE,
    display_name    TEXT NOT NULL,
    role            app_public.member_role NOT NULL DEFAULT 'member',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    -- Lets other tables check that two members are in the same organization.
    UNIQUE (id, organization_id)
);

CREATE TABLE app_public.sources (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    member_id           UUID NOT NULL,
    kind                app_public.source_kind NOT NULL,
    name                TEXT NOT NULL,
    base_url            TEXT,
    external_patient_id TEXT,
    last_synced_at      TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    -- Lets fhir_resources check that a resource and its source belong to the same member.
    UNIQUE (id, member_id),
    CHECK (
        kind <> 'fhir_server'
        OR (base_url IS NOT NULL AND external_patient_id IS NOT NULL)
    )
);

CREATE TABLE app_public.fhir_resources (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    member_id     UUID NOT NULL,
    source_id     UUID NOT NULL,
    resource_type TEXT NOT NULL,
    fhir_id       TEXT NOT NULL,
    resource      JSONB NOT NULL,
    fetched_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (resource ->> 'resourceType' = resource_type),
    -- A new sync of the same resource updates the row instead of duplicating it.
    UNIQUE (source_id, resource_type, fhir_id),
    -- Lets document_chunks and binaries check that they belong to the same member as their document.
    UNIQUE (id, member_id)
);

-- app_hidden: users, organizations, access grants, document chunks and binaries

CREATE TABLE app_hidden.users (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email      TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE app_hidden.organizations (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name       TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE app_hidden.member_access_grants (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id   UUID NOT NULL,
    grantee_member_id UUID NOT NULL,
    subject_member_id UUID NOT NULL,
    -- NULL means every resource type.
    resource_type     TEXT,
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    -- Every member always sees their own data, so no grant is stored for that.
    CHECK (grantee_member_id <> subject_member_id),
    UNIQUE NULLS NOT DISTINCT (grantee_member_id, subject_member_id, resource_type)
);

-- A derived index, not FHIR data: it can always be rebuilt from the documents.
CREATE TABLE app_hidden.document_chunks (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    member_id        UUID NOT NULL,
    fhir_resource_id UUID NOT NULL,
    chunk_index      INTEGER NOT NULL,
    page_number      INTEGER NOT NULL,
    content          TEXT NOT NULL,
    -- 1024 = size of the default embedding model (bge-m3). Another size means a migration and re-embedding.
    embedding        vector(1024) NOT NULL,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (chunk_index >= 0),
    CHECK (page_number >= 1),
    UNIQUE (fhir_resource_id, chunk_index)
);

-- Original file bytes as FHIR Binary resources, kept out of fhir_resources.
CREATE TABLE app_hidden.binaries (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    member_id        UUID NOT NULL,
    fhir_resource_id UUID NOT NULL,
    content_type     TEXT NOT NULL,
    data             BYTEA NOT NULL,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    CHECK (content_type <> '')
);

-- app_private: secrets

CREATE TABLE app_private.user_credentials (
    user_id       UUID PRIMARY KEY,
    password_hash TEXT NOT NULL,
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

------------------------------------------------------------------------------
-- FOREIGN KEYS

ALTER TABLE app_public.members
    ADD FOREIGN KEY (organization_id) REFERENCES app_hidden.organizations (id) ON DELETE CASCADE,
    ADD FOREIGN KEY (user_id) REFERENCES app_hidden.users (id) ON DELETE SET NULL;

ALTER TABLE app_public.sources
    ADD FOREIGN KEY (member_id) REFERENCES app_public.members (id) ON DELETE CASCADE;

-- The source must belong to the same member as the resource.
ALTER TABLE app_public.fhir_resources
    ADD FOREIGN KEY (source_id, member_id)
        REFERENCES app_public.sources (id, member_id) ON DELETE CASCADE;

-- Both members must be in the grant's organization.
ALTER TABLE app_hidden.member_access_grants
    ADD FOREIGN KEY (grantee_member_id, organization_id)
        REFERENCES app_public.members (id, organization_id) ON DELETE CASCADE,
    ADD FOREIGN KEY (subject_member_id, organization_id)
        REFERENCES app_public.members (id, organization_id) ON DELETE CASCADE;

-- The document must belong to the same member as the chunk; deleting the document deletes its chunks.
ALTER TABLE app_hidden.document_chunks
    ADD FOREIGN KEY (fhir_resource_id, member_id)
        REFERENCES app_public.fhir_resources (id, member_id) ON DELETE CASCADE;

-- The resource must belong to the same member as the binary; deleting the resource deletes its binaries.
ALTER TABLE app_hidden.binaries
    ADD FOREIGN KEY (fhir_resource_id, member_id)
        REFERENCES app_public.fhir_resources (id, member_id) ON DELETE CASCADE;

ALTER TABLE app_private.user_credentials
    ADD FOREIGN KEY (user_id) REFERENCES app_hidden.users (id) ON DELETE CASCADE;

------------------------------------------------------------------------------
-- INDEXES

CREATE INDEX members_organization_id_idx ON app_public.members (organization_id);

CREATE INDEX sources_member_id_idx ON app_public.sources (member_id);

-- At most one document_upload source and one agent source per member.
CREATE UNIQUE INDEX sources_member_id_singleton_kind_key ON app_public.sources (member_id, kind)
    WHERE kind IN ('document_upload', 'agent');

CREATE INDEX fhir_resources_member_type_idx ON app_public.fhir_resources (member_id, resource_type);

-- Index on the foreign key: also needed for PostGraphile to expose source -> resources.
CREATE INDEX fhir_resources_source_member_idx ON app_public.fhir_resources (source_id, member_id);

-- Case-insensitive: Luca@x.com and luca@x.com are the same user.
CREATE UNIQUE INDEX users_email_key ON app_hidden.users (lower(email));

-- Lookups by grantee use the UNIQUE index of member_access_grants, which starts with grantee_member_id.
-- Lookups by subject (deleting a member, later the access checks) need their own index.
CREATE INDEX member_access_grants_subject_idx ON app_hidden.member_access_grants (subject_member_id, organization_id);

-- Cascade deletes by document use the UNIQUE (fhir_resource_id, chunk_index) index.
-- Retrieval always filters by member first.
CREATE INDEX document_chunks_member_id_idx ON app_hidden.document_chunks (member_id);

-- Approximate nearest neighbour search with the cosine distance operator (<=>).
CREATE INDEX document_chunks_embedding_idx ON app_hidden.document_chunks
    USING hnsw (embedding vector_cosine_ops);

CREATE INDEX binaries_fhir_resource_id_idx ON app_hidden.binaries (fhir_resource_id, member_id);

------------------------------------------------------------------------------
-- COMMENTS: descriptions shown in GraphQL, and smart tags (@behavior) read by PostGraphile

COMMENT ON TABLE app_public.members IS 'A person in an organization. Health data always belongs to a member.';
COMMENT ON COLUMN app_public.members.display_name IS 'Name shown in the app.';
COMMENT ON COLUMN app_public.members.role IS 'An admin decides who can see whose data.';

COMMENT ON TABLE app_public.sources IS 'Where a member''s data comes from: a FHIR server, a wearable, notes saved by the agent, or documents uploaded by the user.';
COMMENT ON COLUMN app_public.sources.base_url IS 'FHIR server base URL (fhir_server only).';
COMMENT ON COLUMN app_public.sources.external_patient_id IS 'The patient id on the FHIR server (fhir_server only).';
COMMENT ON COLUMN app_public.sources.last_synced_at IS 'When the last successful sync finished.';

COMMENT ON TABLE app_public.fhir_resources IS 'Every piece of health data, from any source, stored as an unchanged FHIR R4 resource.';
COMMENT ON COLUMN app_public.fhir_resources.resource_type IS 'FHIR resource type, e.g. Observation or Condition.';
COMMENT ON COLUMN app_public.fhir_resources.fhir_id IS 'Resource id given by the source (for agent notes, generated by Doky).';
COMMENT ON COLUMN app_public.fhir_resources.resource IS 'The FHIR resource as JSON.';
COMMENT ON COLUMN app_public.fhir_resources.fetched_at IS 'When Doky last downloaded this resource.';

COMMENT ON TABLE app_hidden.users IS 'User who can log in to Doky.';
COMMENT ON TABLE app_hidden.organizations IS 'A group that shares one Doky installation: a person alone, a family, a practice.';
COMMENT ON TABLE app_hidden.member_access_grants IS 'Lets the grantee see the subject''s data.';
COMMENT ON TABLE app_hidden.document_chunks IS 'Pieces of a document''s text with their embeddings, used for search by the chat. Derived from fhir_resources and can be rebuilt.';
COMMENT ON COLUMN app_hidden.document_chunks.fhir_resource_id IS 'The DocumentReference the text comes from.';
COMMENT ON COLUMN app_hidden.document_chunks.chunk_index IS 'Position of the chunk in the document, starting at 0.';
COMMENT ON COLUMN app_hidden.document_chunks.page_number IS 'Page where the chunk starts, starting at 1.';
COMMENT ON COLUMN app_hidden.document_chunks.content IS 'Contextual header (title, upload date, start of the document) followed by the chunk text.';
COMMENT ON COLUMN app_hidden.document_chunks.embedding IS 'Embedding of content; its size depends on the embedding model.';
COMMENT ON TABLE app_hidden.binaries IS 'Original file bytes, as FHIR Binary resources.';
COMMENT ON COLUMN app_hidden.binaries.fhir_resource_id IS 'The resource that controls access to the file (FHIR securityContext).';

COMMENT ON TABLE app_private.user_credentials IS 'Password hashes.';
        
-- Hidden from GraphQL: they point to app_hidden tables, or exist only for integrity checks.
COMMENT ON COLUMN app_public.members.user_id IS '@behavior -*';
COMMENT ON COLUMN app_public.members.organization_id IS '@behavior -*';
COMMENT ON CONSTRAINT members_user_id_key ON app_public.members IS '@behavior -*';
COMMENT ON CONSTRAINT members_id_organization_id_key ON app_public.members IS '@behavior -*';
-- Hidden from GraphQL: exists only for the fhir_resources foreign key.
COMMENT ON CONSTRAINT sources_id_member_id_key ON app_public.sources IS '@behavior -*';
-- Hidden from GraphQL: exists only for the document_chunks and binaries foreign keys.
COMMENT ON CONSTRAINT fhir_resources_id_member_id_key ON app_public.fhir_resources IS '@behavior -*';

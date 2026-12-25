ALTER TABLE documents
  ADD COLUMN IF NOT EXISTS search_tsv tsvector
  GENERATED ALWAYS AS (to_tsvector('english', title || ' ' || content)) STORED;

CREATE INDEX IF NOT EXISTS documents_search_tsv_idx
  ON documents USING GIN (search_tsv);

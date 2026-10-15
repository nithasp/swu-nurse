-- One table holds every lookup list (prefixes, agencies, provinces, leave types, ...). The
-- `type` column names the list; `parent_id` links districts to provinces and sub-districts to
-- districts; `parent_code` groups leave types; `extra` carries list-specific values such as zipcodes.
CREATE TABLE master_data (
    id SERIAL PRIMARY KEY,
    type VARCHAR(50) NOT NULL,
    code VARCHAR(50),
    name_th VARCHAR(255) NOT NULL,
    name_en VARCHAR(255),
    parent_id INTEGER REFERENCES master_data(id) ON DELETE CASCADE,
    parent_code VARCHAR(50),
    amount INTEGER,
    sort_order INTEGER NOT NULL DEFAULT 0,
    extra JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE INDEX master_data_type_idx ON master_data(type, sort_order, id) WHERE deleted_at IS NULL;
CREATE INDEX master_data_parent_idx ON master_data(parent_id);
CREATE INDEX master_data_type_code_idx ON master_data(type, code);

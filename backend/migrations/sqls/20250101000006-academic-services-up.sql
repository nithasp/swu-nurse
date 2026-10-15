-- One row per academic service project. Which columns are used depends on the budget source:
-- income/national projects carry rounds, targets and budgets; registration-fee projects carry
-- participants, revenue and the alumni list.
CREATE TABLE academic_services (
    id SERIAL PRIMARY KEY,
    budget_source_id INTEGER NOT NULL REFERENCES master_data(id),
    name TEXT NOT NULL,
    date_start TIMESTAMPTZ,
    date_end TIMESTAMPTZ,
    owner_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    rounds JSONB NOT NULL DEFAULT '[]'::jsonb,
    targets JSONB NOT NULL DEFAULT '[]'::jsonb,
    location TEXT,
    sub_district_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    district_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    province_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    receive_budget NUMERIC(14, 2),
    use_budget NUMERIC(14, 2),
    objective TEXT,
    benefit TEXT,
    suggestion TEXT,
    satisfaction TEXT,
    teaching_integration TEXT,
    culture_integration TEXT,
    research_integration TEXT,
    reason TEXT,
    participant INTEGER,
    revenue NUMERIC(14, 2),
    receive_education_fund_count INTEGER,
    receive_education_fund_alumni_count INTEGER,
    training_alumni_list JSONB NOT NULL DEFAULT '[]'::jsonb,
    training_site_count INTEGER,
    operation_training_site_name TEXT,
    satisfaction_operation_avg VARCHAR(50),
    satisfaction_theory_avg VARCHAR(50),
    satisfaction_overall_avg VARCHAR(50),
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE INDEX academic_services_date_start_idx ON academic_services(date_start) WHERE deleted_at IS NULL;
CREATE INDEX academic_services_owner_idx ON academic_services(owner_user_id);
CREATE INDEX academic_services_budget_source_idx ON academic_services(budget_source_id);

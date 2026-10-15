CREATE TABLE researches (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    date_publish DATE,
    leader_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    leader_prefix_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    leader_personnel_type_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    leader_name VARCHAR(255),
    contract_number VARCHAR(100),
    date_contract_start DATE,
    date_contract_end DATE,
    funding_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    budget_sponser VARCHAR(255),
    budget_amount NUMERIC(14, 2),
    human_ethics_certificate VARCHAR(255),
    publisher VARCHAR(255),
    impact_factor_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    weight NUMERIC(10, 2),
    cost NUMERIC(14, 2),
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE INDEX researches_date_publish_idx ON researches(date_publish) WHERE deleted_at IS NULL;
CREATE INDEX researches_leader_idx ON researches(leader_user_id);

CREATE TABLE articles (
    id SERIAL PRIMARY KEY,
    article_type_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    date_publish DATE,
    author_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    author_prefix_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    author_personnel_type_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    author_name VARCHAR(255),
    name TEXT NOT NULL,
    publisher VARCHAR(255),
    impact_factor_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE INDEX articles_date_publish_idx ON articles(date_publish) WHERE deleted_at IS NULL;

CREATE TABLE textbooks (
    id SERIAL PRIMARY KEY,
    date_publish DATE,
    author_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    author_prefix_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    author_personnel_type_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    author_name VARCHAR(255),
    name TEXT NOT NULL,
    publisher VARCHAR(255),
    impact_factor_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    funding TEXT,
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    deleted_at TIMESTAMPTZ
);

CREATE INDEX textbooks_date_publish_idx ON textbooks(date_publish) WHERE deleted_at IS NULL;

-- Co-authors of researches, articles and textbooks (member_role = member | expert)
CREATE TABLE work_members (
    id SERIAL PRIMARY KEY,
    work_type VARCHAR(20) NOT NULL CHECK (work_type IN ('research', 'article', 'textbook')),
    work_id INTEGER NOT NULL,
    member_role VARCHAR(20) NOT NULL DEFAULT 'member' CHECK (member_role IN ('member', 'expert')),
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    position_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    personnel_type_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    name VARCHAR(255),
    sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX work_members_work_idx ON work_members(work_type, work_id);
CREATE INDEX work_members_user_idx ON work_members(user_id);

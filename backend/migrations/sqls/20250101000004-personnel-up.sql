-- A personnel record is the user account itself (personnelId = users.id); the tables below hang
-- off it one-to-one (info, history, current address) or one-to-many (addresses, contracts, ...).
CREATE TABLE personnel_info (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    prefix_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    internal_prefix_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    firstname VARCHAR(150) NOT NULL DEFAULT '',
    middlename VARCHAR(150),
    lastname VARCHAR(150) NOT NULL DEFAULT '',
    firstname_en VARCHAR(150),
    middlename_en VARCHAR(150),
    lastname_en VARCHAR(150),
    gender VARCHAR(10),
    citizen_id VARCHAR(20),
    date_started TIMESTAMPTZ,
    date_started_gov TIMESTAMPTZ,
    personnel_status_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    professional_license_no VARCHAR(100),
    date_of_retirement TIMESTAMPTZ,
    passport_no VARCHAR(50),
    date_started_at_swu TIMESTAMPTZ,
    personnel_type_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    date_report_to_work TIMESTAMPTZ,
    nursing_membership_no VARCHAR(100),
    date_nursing_membership_expired TIMESTAMPTZ,
    reason_for_retirement TEXT,
    detail_for_retirement TEXT,
    image_id INTEGER REFERENCES files(id) ON DELETE SET NULL,
    nursing_association_no VARCHAR(100),
    nursing_association_expire_type SMALLINT NOT NULL DEFAULT 1,
    date_nursing_association_expired TIMESTAMPTZ,
    cv_file_id INTEGER REFERENCES files(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX personnel_info_status_idx ON personnel_info(personnel_status_id);
CREATE INDEX personnel_info_type_idx ON personnel_info(personnel_type_id);

CREATE TABLE personnel_history (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    date_of_birth TIMESTAMPTZ,
    nationality_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    religion_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    ethnicity_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    date_of_retirement TIMESTAMPTZ,
    marital_status_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    number_of_sibling INTEGER,
    blood_type_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    blood_type_rh_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    military_service_status_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    chronic_disease TEXT,
    order_in_sibling INTEGER,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE personnel_current_address (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    house_no VARCHAR(50),
    village VARCHAR(150),
    building VARCHAR(150),
    floor VARCHAR(20),
    soi VARCHAR(150),
    moo VARCHAR(20),
    room VARCHAR(20),
    street VARCHAR(150),
    sub_district_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    district_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    province_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    zipcode VARCHAR(10),
    did_number VARCHAR(50),
    tel VARCHAR(50),
    fax VARCHAR(50),
    website VARCHAR(255),
    university_tel VARCHAR(50),
    internal_university_tel VARCHAR(50),
    internal_university_tel_connect VARCHAR(50),
    contact_tel VARCHAR(50),
    mobile_number VARCHAR(50),
    buasri_id VARCHAR(50),
    primary_email VARCHAR(150),
    secondary_email VARCHAR(150),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE personnel_emergency_contacts (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    prefix VARCHAR(50),
    firstname VARCHAR(150),
    middlename VARCHAR(150),
    lastname VARCHAR(150),
    relationship VARCHAR(100),
    workplace JSONB NOT NULL DEFAULT '{}'::jsonb,
    current_address JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX personnel_emergency_contacts_user_idx ON personnel_emergency_contacts(user_id);

CREATE TABLE personnel_addresses (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    enabled BOOLEAN NOT NULL DEFAULT TRUE,
    address_type_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    house_no VARCHAR(50),
    moo VARCHAR(20),
    floor VARCHAR(20),
    soi VARCHAR(150),
    room VARCHAR(20),
    street VARCHAR(150),
    sub_district_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    district_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    province_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    zipcode VARCHAR(10),
    building VARCHAR(150),
    village VARCHAR(150),
    fax VARCHAR(50),
    tel VARCHAR(50),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX personnel_addresses_user_idx ON personnel_addresses(user_id);

CREATE TABLE personnel_currencies (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    currency_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    currency_number VARCHAR(50),
    budget_type_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    position_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    work_branch_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    agency_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    salary NUMERIC(12, 2),
    experience_compensation NUMERIC(12, 2),
    special_compensation NUMERIC(12, 2),
    currency_type VARCHAR(50),
    division_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    academic_position_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    placement_date TIMESTAMPTZ,
    current_level VARCHAR(50),
    max_level VARCHAR(50),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX personnel_currencies_user_idx ON personnel_currencies(user_id, created_at DESC);
CREATE INDEX personnel_currencies_agency_idx ON personnel_currencies(agency_id);

CREATE TABLE personnel_educations (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    education_year_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    education_level_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    education_institution_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    education_certification_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    educational_branch_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    date_start_education TIMESTAMPTZ,
    course VARCHAR(255),
    year_finish_education_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    date_finish_education TIMESTAMPTZ,
    gov_certify BOOLEAN NOT NULL DEFAULT FALSE,
    evaluate BOOLEAN NOT NULL DEFAULT FALSE,
    remark TEXT,
    country_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    avg_grade NUMERIC(4, 2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX personnel_educations_user_idx ON personnel_educations(user_id);

CREATE TABLE personnel_education_additionals (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    education_year_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    contract_number VARCHAR(100),
    education_level_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    course VARCHAR(255),
    date_leave_education_start TIMESTAMPTZ,
    date_leave_education_end TIMESTAMPTZ,
    implementation TEXT,
    leave_type_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    education_certification_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    education_institution_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX personnel_education_additionals_user_idx ON personnel_education_additionals(user_id);

CREATE TABLE personnel_education_additional_progress (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    education_additional_id INTEGER NOT NULL REFERENCES personnel_education_additionals(id) ON DELETE CASCADE,
    education_year_level INTEGER,
    date_reported TIMESTAMPTZ,
    report_topic_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    detail TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX personnel_education_additional_progress_parent_idx
    ON personnel_education_additional_progress(education_additional_id);

CREATE TABLE personnel_contracts (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    contract_no VARCHAR(100),
    date_contract TIMESTAMPTZ,
    date_hired TIMESTAMPTZ,
    date_contract_expired TIMESTAMPTZ,
    date_contract_cancel TIMESTAMPTZ,
    detail TEXT,
    contract_type_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    cancel_contract BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX personnel_contracts_user_idx ON personnel_contracts(user_id);

CREATE TABLE personnel_leaves (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    leave_type_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    leave_range_type SMALLINT NOT NULL DEFAULT 1,
    remark TEXT,
    date_leave_start TIMESTAMPTZ,
    date_leave_end TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX personnel_leaves_user_idx ON personnel_leaves(user_id);
CREATE INDEX personnel_leaves_start_idx ON personnel_leaves(date_leave_start);

CREATE TABLE personnel_trainings (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    education_year_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    date_training_start TIMESTAMPTZ,
    date_training_end TIMESTAMPTZ,
    duration VARCHAR(100),
    course VARCHAR(255),
    training_payment_type_id SMALLINT NOT NULL DEFAULT 2,
    budget_year_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    subject VARCHAR(255),
    training_type_id INTEGER REFERENCES master_data(id) ON DELETE SET NULL,
    institution VARCHAR(255),
    location VARCHAR(255),
    lecturer VARCHAR(255),
    match_guideline JSONB NOT NULL DEFAULT '{}'::jsonb,
    objective TEXT,
    detail TEXT,
    summary TEXT,
    apply TEXT,
    evaluation TEXT,
    suggestion TEXT,
    training_payment NUMERIC(12, 2),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX personnel_trainings_user_idx ON personnel_trainings(user_id);
CREATE INDEX personnel_trainings_start_idx ON personnel_trainings(date_training_start);

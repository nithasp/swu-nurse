-- The usage history shown on /history. user_id has no foreign key on purpose: the log must
-- outlive the account, which is also why the username, name and role name are copied in.
CREATE TABLE activity_logs (
    id BIGSERIAL PRIMARY KEY,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    user_id INTEGER,
    username VARCHAR(150),
    name VARCHAR(255),
    role_id INTEGER,
    role_name VARCHAR(150),
    module_code VARCHAR(60),
    module_name VARCHAR(150),
    action VARCHAR(30) NOT NULL,
    method VARCHAR(10),
    path VARCHAR(255),
    status_code SMALLINT,
    ip_address VARCHAR(45),
    user_agent VARCHAR(255)
);

CREATE INDEX activity_logs_created_at_idx ON activity_logs(created_at DESC);
CREATE INDEX activity_logs_user_idx ON activity_logs(user_id, created_at DESC);
CREATE INDEX activity_logs_role_idx ON activity_logs(role_id);
CREATE INDEX activity_logs_module_idx ON activity_logs(module_code);

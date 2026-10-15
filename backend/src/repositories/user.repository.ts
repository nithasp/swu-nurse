import pool from '../database';
import { RoleOption } from '../types/auth.types';
import { Queryable, Row } from '../types/database.types';
import { NewUser, StoredUser, UserRecord } from '../types/user.types';
import { requireRow } from '../utils/rows';

const USER_FIELDS = `u.id, u.username, u.first_time_pass, u.enabled, u.is_demo, u.selected_role_id,
  COALESCE(pi.firstname, '') AS firstname, COALESCE(pi.lastname, '') AS lastname`;
const FROM_USERS = `FROM users u LEFT JOIN personnel_info pi ON pi.user_id = u.id`;
const LIVE = 'u.deleted_at IS NULL';

export class UserRepository {
  async findById(id: number, db: Queryable = pool): Promise<UserRecord | null> {
    const { rows } = await db.query(`SELECT ${USER_FIELDS} ${FROM_USERS} WHERE u.id = $1 AND ${LIVE}`, [id]);
    return rows[0] ? toUser(rows[0]) : null;
  }

  async findByUsername(username: string, db: Queryable = pool): Promise<UserRecord | null> {
    const { rows } = await db.query(
      `SELECT ${USER_FIELDS} ${FROM_USERS} WHERE LOWER(u.username) = LOWER($1) AND ${LIVE}`,
      [username],
    );
    return rows[0] ? toUser(rows[0]) : null;
  }

  async findCredentials(username: string, db: Queryable = pool): Promise<StoredUser | null> {
    const { rows } = await db.query(
      `SELECT ${USER_FIELDS}, u.password_hash ${FROM_USERS} WHERE LOWER(u.username) = LOWER($1) AND ${LIVE}`,
      [username],
    );
    return rows[0] ? { ...toUser(rows[0]), passwordHash: rows[0].password_hash as string } : null;
  }

  async findCredentialsById(id: number, db: Queryable = pool): Promise<StoredUser | null> {
    const { rows } = await db.query(
      `SELECT ${USER_FIELDS}, u.password_hash ${FROM_USERS} WHERE u.id = $1 AND ${LIVE}`,
      [id],
    );
    return rows[0] ? { ...toUser(rows[0]), passwordHash: rows[0].password_hash as string } : null;
  }

  async create(user: NewUser, db: Queryable = pool): Promise<number> {
    const { rows } = await db.query(
      `INSERT INTO users (username, password_hash, first_time_pass, enabled, is_demo, selected_role_id)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [
        user.username.trim(),
        user.passwordHash,
        user.firstTimePass,
        user.enabled,
        user.isDemo ?? false,
        user.selectedRoleId ?? user.roleIds[0] ?? null,
      ],
    );
    const id = requireRow(rows, 'INSERT INTO users').id as number;
    await this.setRoles(id, user.roleIds, db);
    return id;
  }

  async updateAccount(
    id: number,
    changes: { username?: string; enabled?: boolean },
    db: Queryable = pool,
  ): Promise<boolean> {
    const fields: string[] = [];
    const values: unknown[] = [];
    if (changes.username !== undefined) fields.push(`username = $${values.push(changes.username.trim())}`);
    if (changes.enabled !== undefined) fields.push(`enabled = $${values.push(changes.enabled)}`);
    if (!fields.length) return true;
    fields.push('updated_at = NOW()');
    const { rowCount } = await db.query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = $${values.push(id)} AND deleted_at IS NULL`,
      values,
    );
    return (rowCount ?? 0) > 0;
  }

  async updatePassword(id: number, passwordHash: string, db: Queryable = pool): Promise<boolean> {
    const { rowCount } = await db.query(
      `UPDATE users SET password_hash = $1, first_time_pass = TRUE, updated_at = NOW()
       WHERE id = $2 AND deleted_at IS NULL`,
      [passwordHash, id],
    );
    return (rowCount ?? 0) > 0;
  }

  async setSelectedRole(id: number, roleId: number, db: Queryable = pool): Promise<void> {
    await db.query(`UPDATE users SET selected_role_id = $1, updated_at = NOW() WHERE id = $2`, [roleId, id]);
  }

  async setRoles(userId: number, roleIds: number[], db: Queryable = pool): Promise<void> {
    await db.query('DELETE FROM user_roles WHERE user_id = $1', [userId]);
    const unique = [...new Set(roleIds.filter((id) => id > 0))];
    if (!unique.length) return;
    const values = unique.map((_, i) => `($1, $${i + 2})`).join(', ');
    await db.query(`INSERT INTO user_roles (user_id, role_id) VALUES ${values} ON CONFLICT DO NOTHING`, [
      userId,
      ...unique,
    ]);
    await db.query(
      `UPDATE users SET selected_role_id = CASE
         WHEN selected_role_id = ANY($2::int[]) THEN selected_role_id ELSE $3 END
       WHERE id = $1`,
      [userId, unique, unique[0]],
    );
  }

  async rolesOf(userId: number, db: Queryable = pool): Promise<RoleOption[]> {
    const { rows } = await db.query(
      `SELECT r.id, r.name FROM user_roles ur
       JOIN roles r ON r.id = ur.role_id AND r.deleted_at IS NULL AND r.enabled = TRUE
       WHERE ur.user_id = $1 ORDER BY r.id`,
      [userId],
    );
    return rows.map((row) => ({ id: row.id as number, name: row.name as string }));
  }

  async softDelete(id: number, db: Queryable = pool): Promise<boolean> {
    const { rowCount } = await db.query(
      `UPDATE users SET deleted_at = NOW(), username = username || '#deleted-' || id, updated_at = NOW()
       WHERE id = $1 AND deleted_at IS NULL`,
      [id],
    );
    return (rowCount ?? 0) > 0;
  }
}

function toUser(row: Row): UserRecord {
  return {
    id: row.id as number,
    username: row.username as string,
    firstTimePass: row.first_time_pass as boolean,
    enabled: row.enabled as boolean,
    isDemo: row.is_demo as boolean,
    selectedRoleId: (row.selected_role_id as number | null) ?? null,
    firstname: row.firstname as string,
    lastname: row.lastname as string,
  };
}

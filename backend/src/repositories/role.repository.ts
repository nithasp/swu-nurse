import pool from '../database';
import { Queryable, Row } from '../types/database.types';
import { Paging } from '../types/pagination.types';
import { Permission, Role, RoleFilters, RoleInput } from '../types/role.types';
import { limitClause } from '../utils/paging';
import { requireRow } from '../utils/rows';
import { likePattern } from '../utils/text';

const ROLE_SELECT = `
  SELECT r.id, r.name, r.enabled, r.is_fixed, r.is_default, r.updated_at,
         COALESCE(json_agg(json_build_object('id', p.id, 'name', p.name, 'code', p.code) ORDER BY p.sort_order, p.id)
                  FILTER (WHERE p.id IS NOT NULL), '[]'::json) AS permissions
  FROM roles r
  LEFT JOIN role_permissions rp ON rp.role_id = r.id
  LEFT JOIN permissions p ON p.id = rp.permission_id`;

function where(filters: RoleFilters, params: unknown[]): string {
  const conditions = ['r.deleted_at IS NULL'];
  if (filters.keyword) conditions.push(`r.name ILIKE $${params.push(likePattern(filters.keyword))}`);
  if (filters.enabled !== undefined) conditions.push(`r.enabled = $${params.push(filters.enabled)}`);
  if (filters.permissionIds?.length) {
    conditions.push(
      `r.id IN (SELECT role_id FROM role_permissions WHERE permission_id = ANY($${params.push(filters.permissionIds)}::int[]))`,
    );
  }
  return ` WHERE ${conditions.join(' AND ')}`;
}

export class RoleRepository {
  async index(filters: RoleFilters, paging: Paging, db: Queryable = pool): Promise<Role[]> {
    const params: unknown[] = [];
    const { rows } = await db.query(
      `${ROLE_SELECT}${where(filters, params)} GROUP BY r.id ORDER BY r.is_fixed DESC, r.id ASC${limitClause(params, paging)}`,
      params,
    );
    return rows.map(toRole);
  }

  async count(filters: RoleFilters, db: Queryable = pool): Promise<number> {
    const params: unknown[] = [];
    const { rows } = await db.query(`SELECT COUNT(*) FROM roles r${where(filters, params)}`, params);
    return Number(rows[0]?.count ?? 0);
  }

  async show(id: number, db: Queryable = pool): Promise<Role | null> {
    const { rows } = await db.query(`${ROLE_SELECT} WHERE r.id = $1 AND r.deleted_at IS NULL GROUP BY r.id`, [
      id,
    ]);
    return rows[0] ? toRole(rows[0]) : null;
  }

  async findDefault(db: Queryable = pool): Promise<Role | null> {
    const { rows } = await db.query(
      `${ROLE_SELECT} WHERE r.deleted_at IS NULL AND r.enabled = TRUE GROUP BY r.id ORDER BY r.is_default DESC, r.is_fixed DESC, r.id LIMIT 1`,
    );
    return rows[0] ? toRole(rows[0]) : null;
  }

  async create(
    input: RoleInput,
    flags: { isFixed?: boolean; isDefault?: boolean } = {},
    db: Queryable = pool,
  ): Promise<Role> {
    const { rows } = await db.query(
      `INSERT INTO roles (name, enabled, is_fixed, is_default) VALUES ($1, $2, $3, $4) RETURNING id`,
      [input.name.trim(), input.enabled, flags.isFixed ?? false, flags.isDefault ?? false],
    );
    const id = requireRow(rows, 'INSERT INTO roles').id as number;
    await this.setPermissions(id, input.permissionIds, db);
    return (await this.show(id, db)) as Role;
  }

  async update(id: number, input: RoleInput, db: Queryable = pool): Promise<Role | null> {
    const { rowCount } = await db.query(
      `UPDATE roles SET name = $1, enabled = $2, updated_at = NOW() WHERE id = $3 AND deleted_at IS NULL`,
      [input.name.trim(), input.enabled, id],
    );
    if (!rowCount) return null;
    await this.setPermissions(id, input.permissionIds, db);
    return this.show(id, db);
  }

  async setPermissions(roleId: number, permissionIds: number[], db: Queryable = pool): Promise<void> {
    await db.query('DELETE FROM role_permissions WHERE role_id = $1', [roleId]);
    const unique = [...new Set(permissionIds.filter((id) => id > 0))];
    if (!unique.length) return;
    await db.query(
      `INSERT INTO role_permissions (role_id, permission_id)
       SELECT $1, id FROM permissions WHERE id = ANY($2::int[]) ON CONFLICT DO NOTHING`,
      [roleId, unique],
    );
  }

  async softDelete(id: number, db: Queryable = pool): Promise<boolean> {
    const { rowCount } = await db.query(
      `UPDATE roles SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1 AND deleted_at IS NULL AND is_fixed = FALSE`,
      [id],
    );
    return (rowCount ?? 0) > 0;
  }

  async userCount(roleId: number, db: Queryable = pool): Promise<number> {
    const { rows } = await db.query(
      `SELECT COUNT(*) FROM user_roles ur JOIN users u ON u.id = ur.user_id AND u.deleted_at IS NULL WHERE ur.role_id = $1`,
      [roleId],
    );
    return Number(rows[0]?.count ?? 0);
  }

  async allPermissions(db: Queryable = pool): Promise<Permission[]> {
    const { rows } = await db.query(
      `SELECT id, code, name, parent_id, sort_order FROM permissions ORDER BY sort_order, id`,
    );
    return rows.map((row) => ({
      id: row.id as number,
      code: row.code as string,
      name: row.name as string,
      parentId: (row.parent_id as number | null) ?? null,
      sortOrder: row.sort_order as number,
    }));
  }

  async permissionCodesOfRole(roleId: number, db: Queryable = pool): Promise<string[]> {
    const { rows } = await db.query(
      `SELECT p.code FROM role_permissions rp JOIN permissions p ON p.id = rp.permission_id
       JOIN roles r ON r.id = rp.role_id AND r.deleted_at IS NULL AND r.enabled = TRUE
       WHERE rp.role_id = $1`,
      [roleId],
    );
    return rows.map((row) => row.code as string);
  }

  async upsertPermission(
    code: string,
    name: string,
    parentCode: string | null,
    sortOrder: number,
    db: Queryable = pool,
  ): Promise<number> {
    const { rows } = await db.query(
      `INSERT INTO permissions (code, name, parent_id, sort_order)
       VALUES ($1, $2, (SELECT id FROM permissions WHERE code = $3), $4)
       ON CONFLICT (code) DO UPDATE SET name = EXCLUDED.name, parent_id = EXCLUDED.parent_id, sort_order = EXCLUDED.sort_order
       RETURNING id`,
      [code, name, parentCode, sortOrder],
    );
    return requireRow(rows, 'INSERT INTO permissions').id as number;
  }
}

function toRole(row: Row): Role {
  return {
    id: row.id as number,
    name: row.name as string,
    enabled: row.enabled as boolean,
    isFixed: row.is_fixed as boolean,
    isDefault: row.is_default as boolean,
    dateUpdated: row.updated_at as Date,
    permissions: row.permissions as Role['permissions'],
  };
}

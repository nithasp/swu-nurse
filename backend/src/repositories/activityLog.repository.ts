import pool from '../database';
import { ActivityFilters, ActivityLog, NewActivityLog } from '../types/activityLog.types';
import { Queryable, Row } from '../types/database.types';
import { Paging } from '../types/pagination.types';
import { limitClause } from '../utils/paging';
import { clip, likePattern } from '../utils/text';

function where(filters: ActivityFilters, params: unknown[]): string {
  const conditions: string[] = [];
  if (filters.keyword) {
    const like = `$${params.push(likePattern(filters.keyword))}`;
    conditions.push(
      `(username ILIKE ${like} OR name ILIKE ${like} OR role_name ILIKE ${like} OR module_name ILIKE ${like} OR action ILIKE ${like})`,
    );
  }
  if (filters.roleIds?.length) conditions.push(`role_id = ANY($${params.push(filters.roleIds)}::int[])`);
  if (filters.moduleCodes?.length)
    conditions.push(`module_code = ANY($${params.push(filters.moduleCodes)}::varchar[])`);
  if (filters.from) conditions.push(`created_at >= $${params.push(filters.from)}`);
  if (filters.to) conditions.push(`created_at <= $${params.push(filters.to)}`);
  return conditions.length ? ` WHERE ${conditions.join(' AND ')}` : '';
}

export class ActivityLogRepository {
  async create(entry: NewActivityLog, db: Queryable = pool): Promise<void> {
    await db.query(
      `INSERT INTO activity_logs
         (user_id, username, name, role_id, role_name, module_code, module_name, action, method, path, status_code, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
      [
        entry.userId ?? null,
        clip(entry.username, 150),
        clip(entry.name, 255),
        entry.roleId ?? null,
        clip(entry.roleName, 150),
        clip(entry.moduleCode, 60),
        clip(entry.moduleName, 150),
        entry.action,
        clip(entry.method, 10),
        clip(entry.path, 255),
        entry.statusCode ?? null,
        clip(entry.ipAddress, 45),
        clip(entry.userAgent, 255),
      ],
    );
  }

  async index(filters: ActivityFilters, paging: Paging, db: Queryable = pool): Promise<ActivityLog[]> {
    const params: unknown[] = [];
    const { rows } = await db.query(
      `SELECT * FROM activity_logs${where(filters, params)} ORDER BY created_at DESC, id DESC${limitClause(params, paging)}`,
      params,
    );
    return rows.map(toLog);
  }

  async count(filters: ActivityFilters, db: Queryable = pool): Promise<number> {
    const params: unknown[] = [];
    const { rows } = await db.query(`SELECT COUNT(*) FROM activity_logs${where(filters, params)}`, params);
    return Number(rows[0]?.count ?? 0);
  }

  async deleteOlderThan(days: number, db: Queryable = pool): Promise<number> {
    const { rowCount } = await db.query(
      `DELETE FROM activity_logs WHERE created_at < NOW() - $1::int * INTERVAL '1 day'`,
      [days],
    );
    return rowCount ?? 0;
  }
}

function toLog(row: Row): ActivityLog {
  return {
    id: Number(row.id),
    dateCreated: row.created_at as Date,
    userId: (row.user_id as number | null) ?? null,
    username: (row.username as string | null) ?? null,
    name: (row.name as string | null) ?? null,
    roleId: (row.role_id as number | null) ?? null,
    roleName: (row.role_name as string | null) ?? null,
    moduleCode: (row.module_code as string | null) ?? null,
    module: (row.module_name as string | null) ?? null,
    action: row.action as string,
    ipAddress: (row.ip_address as string | null) ?? null,
  };
}

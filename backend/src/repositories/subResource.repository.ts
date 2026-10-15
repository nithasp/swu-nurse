import pool from '../database';
import { Queryable, Row } from '../types/database.types';
import { Page, Paging } from '../types/pagination.types';
import { toDate, toDateOnly } from '../utils/dates';
import { limitClause } from '../utils/paging';
import { camelRow, idOrNull, numberOr, requireRow, textOrNull } from '../utils/rows';

export type ColumnType = 'text' | 'int' | 'number' | 'bool' | 'timestamp' | 'date' | 'json' | 'id';

export interface ColumnSpec {
  field: string;
  column: string;
  type: ColumnType;
}

export const col = (field: string, type: ColumnType, column?: string): ColumnSpec => ({
  field,
  type,
  column: column ?? field.replace(/[A-Z]/g, (c) => `_${c.toLowerCase()}`),
});

export function coerce(type: ColumnType, value: unknown): unknown {
  switch (type) {
    case 'id':
      return idOrNull(value);
    case 'int': {
      if (value === null || value === undefined || value === '') return null;
      return Math.trunc(numberOr(value, 0));
    }
    case 'number': {
      if (value === null || value === undefined || value === '') return null;
      return numberOr(value, 0);
    }
    case 'bool':
      return value === true || value === 'true' || value === 1 || value === '1';
    case 'timestamp':
      return toDate(value);
    case 'date':
      return toDateOnly(value);
    case 'json':
      return JSON.stringify(value ?? null);
    default:
      return textOrNull(value);
  }
}

// CRUD for the tables that hang off a personnel record (addresses, contracts, leaves, ...). Each
// instance is configured with its table and the camelCase <-> snake_case column map, so the
// controllers for all nine sub-lists share one code path.
export class SubResourceRepository {
  constructor(
    readonly table: string,
    readonly columns: ColumnSpec[],
    private readonly ownerColumn = 'user_id',
    private readonly orderBy = 'created_at DESC, id DESC',
  ) {}

  async listByOwner(ownerId: number, paging: Paging, db: Queryable = pool): Promise<Page<Row>> {
    const params: unknown[] = [ownerId];
    const [{ rows }, count] = await Promise.all([
      db.query(
        `SELECT *, created_at AS date_created, updated_at AS date_updated FROM ${this.table}
         WHERE ${this.ownerColumn} = $1 ORDER BY ${this.orderBy}${limitClause(params, paging)}`,
        params,
      ),
      db.query(`SELECT COUNT(*) FROM ${this.table} WHERE ${this.ownerColumn} = $1`, [ownerId]),
    ]);
    return { items: rows.map((row) => camelRow(row)), total: Number(count.rows[0]?.count ?? 0) };
  }

  async listWhere(
    condition: string,
    params: unknown[],
    paging: Paging,
    db: Queryable = pool,
  ): Promise<Page<Row>> {
    const listParams = [...params];
    const [{ rows }, count] = await Promise.all([
      db.query(
        `SELECT *, created_at AS date_created, updated_at AS date_updated FROM ${this.table}
         WHERE ${condition} ORDER BY ${this.orderBy}${limitClause(listParams, paging)}`,
        listParams,
      ),
      db.query(`SELECT COUNT(*) FROM ${this.table} WHERE ${condition}`, params),
    ]);
    return { items: rows.map((row) => camelRow(row)), total: Number(count.rows[0]?.count ?? 0) };
  }

  async findOne(ownerId: number, id: number, db: Queryable = pool): Promise<Row | null> {
    const { rows } = await db.query(
      `SELECT *, created_at AS date_created, updated_at AS date_updated FROM ${this.table}
       WHERE ${this.ownerColumn} = $1 AND id = $2`,
      [ownerId, id],
    );
    return rows[0] ? camelRow(rows[0]) : null;
  }

  async create(ownerId: number, data: Row, db: Queryable = pool): Promise<Row> {
    const names = [this.ownerColumn, ...this.columns.map((c) => c.column)];
    const values = [ownerId, ...this.columns.map((c) => coerce(c.type, data[c.field]))];
    const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
    const { rows } = await db.query(
      `INSERT INTO ${this.table} (${names.join(', ')}) VALUES (${placeholders})
       RETURNING *, created_at AS date_created, updated_at AS date_updated`,
      values,
    );
    return camelRow(requireRow(rows, `INSERT INTO ${this.table}`));
  }

  async update(ownerId: number, id: number, data: Row, db: Queryable = pool): Promise<Row | null> {
    const present = this.columns.filter((c) => data[c.field] !== undefined);
    const values: unknown[] = [];
    const sets = present.map((c) => `${c.column} = $${values.push(coerce(c.type, data[c.field]))}`);
    sets.push('updated_at = NOW()');
    const { rows } = await db.query(
      `UPDATE ${this.table} SET ${sets.join(', ')}
       WHERE ${this.ownerColumn} = $${values.push(ownerId)} AND id = $${values.push(id)}
       RETURNING *, created_at AS date_created, updated_at AS date_updated`,
      values,
    );
    return rows[0] ? camelRow(rows[0]) : null;
  }

  async delete(ownerId: number, id: number, db: Queryable = pool): Promise<boolean> {
    const { rowCount } = await db.query(
      `DELETE FROM ${this.table} WHERE ${this.ownerColumn} = $1 AND id = $2`,
      [ownerId, id],
    );
    return (rowCount ?? 0) > 0;
  }

  async deleteAllOf(ownerId: number, db: Queryable = pool): Promise<void> {
    await db.query(`DELETE FROM ${this.table} WHERE ${this.ownerColumn} = $1`, [ownerId]);
  }
}

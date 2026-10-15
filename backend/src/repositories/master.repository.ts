import pool from '../database';
import { Queryable, Row } from '../types/database.types';
import { MasterFilters, MasterInput, MasterItem } from '../types/master.types';
import { Paging } from '../types/pagination.types';
import { limitClause } from '../utils/paging';
import { requireRow } from '../utils/rows';
import { likePattern } from '../utils/text';

const FIELDS =
  'id, type, code, name_th, name_en, parent_id, parent_code, amount, sort_order, extra, created_at, updated_at';
const LIVE = 'deleted_at IS NULL';

function where(type: string, filters: MasterFilters, params: unknown[]): string {
  const conditions = [`type = $${params.push(type)}`, LIVE];
  if (filters.keyword) {
    const like = `$${params.push(likePattern(filters.keyword))}`;
    conditions.push(`(name_th ILIKE ${like} OR name_en ILIKE ${like} OR code ILIKE ${like})`);
  }
  if (filters.parentId) conditions.push(`parent_id = $${params.push(filters.parentId)}`);
  if (filters.parentCode) conditions.push(`parent_code = $${params.push(filters.parentCode)}`);
  if (filters.codes?.length) conditions.push(`code = ANY($${params.push(filters.codes)}::varchar[])`);
  return ` WHERE ${conditions.join(' AND ')}`;
}

export class MasterRepository {
  async index(
    type: string,
    filters: MasterFilters,
    paging: Paging,
    db: Queryable = pool,
  ): Promise<MasterItem[]> {
    const params: unknown[] = [];
    const { rows } = await db.query(
      `SELECT ${FIELDS} FROM master_data${where(type, filters, params)} ORDER BY sort_order, id${limitClause(params, paging)}`,
      params,
    );
    return rows.map(toItem);
  }

  async count(type: string, filters: MasterFilters, db: Queryable = pool): Promise<number> {
    const params: unknown[] = [];
    const { rows } = await db.query(
      `SELECT COUNT(*) FROM master_data${where(type, filters, params)}`,
      params,
    );
    return Number(rows[0]?.count ?? 0);
  }

  async all(db: Queryable = pool): Promise<MasterItem[]> {
    const { rows } = await db.query(
      `SELECT ${FIELDS} FROM master_data WHERE ${LIVE} ORDER BY type, sort_order, id`,
    );
    return rows.map(toItem);
  }

  async show(type: string, id: number, db: Queryable = pool): Promise<MasterItem | null> {
    const { rows } = await db.query(
      `SELECT ${FIELDS} FROM master_data WHERE type = $1 AND id = $2 AND ${LIVE}`,
      [type, id],
    );
    return rows[0] ? toItem(rows[0]) : null;
  }

  async findById(id: number, db: Queryable = pool): Promise<MasterItem | null> {
    const { rows } = await db.query(`SELECT ${FIELDS} FROM master_data WHERE id = $1 AND ${LIVE}`, [id]);
    return rows[0] ? toItem(rows[0]) : null;
  }

  async findByCode(type: string, code: string, db: Queryable = pool): Promise<MasterItem | null> {
    const { rows } = await db.query(
      `SELECT ${FIELDS} FROM master_data WHERE type = $1 AND code = $2 AND ${LIVE}`,
      [type, code],
    );
    return rows[0] ? toItem(rows[0]) : null;
  }

  async findByName(type: string, nameTh: string, db: Queryable = pool): Promise<MasterItem | null> {
    const { rows } = await db.query(
      `SELECT ${FIELDS} FROM master_data WHERE type = $1 AND LOWER(name_th) = LOWER($2) AND ${LIVE} LIMIT 1`,
      [type, nameTh.trim()],
    );
    return rows[0] ? toItem(rows[0]) : null;
  }

  async create(type: string, input: MasterInput, db: Queryable = pool): Promise<MasterItem> {
    const { rows } = await db.query(
      `INSERT INTO master_data (type, code, name_th, name_en, parent_id, parent_code, amount, sort_order, extra)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) RETURNING ${FIELDS}`,
      [
        type,
        input.code ?? null,
        input.nameTh.trim(),
        input.nameEn?.trim() || null,
        input.parentId ?? null,
        input.parentCode ?? null,
        input.amount ?? null,
        input.sortOrder ?? 0,
        JSON.stringify(input.extra ?? {}),
      ],
    );
    return toItem(requireRow(rows, 'INSERT INTO master_data'));
  }

  async update(
    type: string,
    id: number,
    input: MasterInput,
    db: Queryable = pool,
  ): Promise<MasterItem | null> {
    const { rows } = await db.query(
      `UPDATE master_data SET
         name_th = $3,
         name_en = COALESCE($4, name_en),
         code = COALESCE($5, code),
         parent_id = COALESCE($6, parent_id),
         parent_code = COALESCE($7, parent_code),
         amount = COALESCE($8, amount),
         extra = COALESCE($9::jsonb, extra),
         updated_at = NOW()
       WHERE type = $1 AND id = $2 AND ${LIVE} RETURNING ${FIELDS}`,
      [
        type,
        id,
        input.nameTh.trim(),
        input.nameEn === undefined ? null : input.nameEn?.trim() || '',
        input.code ?? null,
        input.parentId ?? null,
        input.parentCode ?? null,
        input.amount ?? null,
        input.extra ? JSON.stringify(input.extra) : null,
      ],
    );
    return rows[0] ? toItem(rows[0]) : null;
  }

  async softDelete(type: string, id: number, db: Queryable = pool): Promise<boolean> {
    const { rowCount } = await db.query(
      `UPDATE master_data SET deleted_at = NOW(), updated_at = NOW() WHERE type = $1 AND id = $2 AND ${LIVE}`,
      [type, id],
    );
    return (rowCount ?? 0) > 0;
  }
}

function toItem(row: Row): MasterItem {
  return {
    id: row.id as number,
    type: row.type as string,
    code: (row.code as string | null) ?? null,
    nameTh: row.name_th as string,
    nameEn: (row.name_en as string | null) ?? null,
    parentId: (row.parent_id as number | null) ?? null,
    parentCode: (row.parent_code as string | null) ?? null,
    amount: (row.amount as number | null) ?? null,
    sortOrder: row.sort_order as number,
    extra: (row.extra as Record<string, unknown>) ?? {},
    dateCreated: row.created_at as Date,
    dateUpdated: row.updated_at as Date,
  };
}

import pool from '../database';
import { Queryable, Row } from '../types/database.types';
import { Paging } from '../types/pagination.types';
import { BUDDHIST_OFFSET } from '../utils/dates';
import { limitClause } from '../utils/paging';
import { camelRow, camelRows, requireRow } from '../utils/rows';
import { likePattern } from '../utils/text';
import { coerce, col, ColumnSpec } from './subResource.repository';

export type WorkType = 'research' | 'article' | 'textbook';

export interface WorkFilters {
  keyword?: string | undefined;
  recordYears?: number[] | undefined;
  ownerIds?: number[] | undefined;
  impactFactorIds?: number[] | undefined;
  articleTypeIds?: number[] | undefined;
  ids?: number[] | undefined;
  memberUserIds?: number[] | undefined;
}

export interface WorkOwnerInput {
  userId: number | null;
  prefixId: number | null;
  personnelTypeId: number | null;
  name: string | null;
}

export interface WorkMemberInput {
  userId: number | null;
  positionId: number | null;
  personnelTypeId: number | null;
  name: string | null;
  role: 'member' | 'expert';
}

interface WorkConfig {
  table: string;
  type: WorkType;
  ownerPrefix: 'leader' | 'author';
  columns: ColumnSpec[];
}

const CONFIGS: Record<WorkType, WorkConfig> = {
  research: {
    table: 'researches',
    type: 'research',
    ownerPrefix: 'leader',
    columns: [
      col('name', 'text'),
      col('datePublish', 'date'),
      col('contractNumber', 'text'),
      col('dateContractStart', 'date'),
      col('dateContractEnd', 'date'),
      col('fundingId', 'id'),
      col('budgetSponser', 'text'),
      col('budgetAmount', 'number'),
      col('humanEthicsCertificate', 'text'),
      col('publisher', 'text'),
      col('impactFactorId', 'id'),
      col('weight', 'number'),
      col('cost', 'number'),
    ],
  },
  article: {
    table: 'articles',
    type: 'article',
    ownerPrefix: 'author',
    columns: [
      col('name', 'text'),
      col('datePublish', 'date'),
      col('articleTypeId', 'id'),
      col('publisher', 'text'),
      col('impactFactorId', 'id'),
    ],
  },
  textbook: {
    table: 'textbooks',
    type: 'textbook',
    ownerPrefix: 'author',
    columns: [
      col('name', 'text'),
      col('datePublish', 'date'),
      col('publisher', 'text'),
      col('impactFactorId', 'id'),
      col('funding', 'text'),
    ],
  },
};

export class WorkRepository {
  private readonly cfg: WorkConfig;

  constructor(type: WorkType) {
    this.cfg = CONFIGS[type];
  }

  get type(): WorkType {
    return this.cfg.type;
  }

  get table(): string {
    return this.cfg.table;
  }

  private baseSelect(): string {
    const p = this.cfg.ownerPrefix;
    const t = this.cfg.type;
    return `
      SELECT w.*, w.created_at AS date_created, w.updated_at AS date_updated,
             (EXTRACT(YEAR FROM w.date_publish)::int + ${BUDDHIST_OFFSET}) AS record_year,
             w.${p}_user_id AS owner_user_id, w.${p}_prefix_id AS owner_prefix_id,
             w.${p}_personnel_type_id AS owner_personnel_type_id,
             COALESCE(NULLIF(TRIM(CONCAT_WS(' ', opi.firstname, opi.lastname)), ''), w.${p}_name, '') AS owner_person_name,
             TRIM(CONCAT_WS(' ', opf.name_th, COALESCE(NULLIF(TRIM(CONCAT_WS(' ', opi.firstname, opi.lastname)), ''), w.${p}_name))) AS owner_name,
             opf.name_th AS owner_prefix, opt.name_th AS owner_personnel_type,
             imf.name_th AS impact_factor, imf.name_th AS data_type,
             ${t === 'article' ? 'at.name_th AS article_type,' : ''}
             ${t === 'research' ? 'fd.name_th AS funding_name,' : ''}
             (SELECT STRING_AGG(COALESCE(NULLIF(TRIM(CONCAT_WS(' ', mpi.firstname, mpi.lastname)), ''), m.name), ' | ' ORDER BY m.sort_order, m.id)
                FROM work_members m LEFT JOIN personnel_info mpi ON mpi.user_id = m.user_id
               WHERE m.work_type = '${t}' AND m.work_id = w.id AND m.member_role = 'member') AS member
      FROM ${this.cfg.table} w
      LEFT JOIN personnel_info opi ON opi.user_id = w.${p}_user_id
      LEFT JOIN master_data opf ON opf.id = w.${p}_prefix_id
      LEFT JOIN master_data opt ON opt.id = w.${p}_personnel_type_id
      LEFT JOIN master_data imf ON imf.id = w.impact_factor_id
      ${t === 'article' ? 'LEFT JOIN master_data at ON at.id = w.article_type_id' : ''}
      ${t === 'research' ? 'LEFT JOIN master_data fd ON fd.id = w.funding_id' : ''}`;
  }

  private where(filters: WorkFilters, params: unknown[]): string {
    const p = this.cfg.ownerPrefix;
    const conditions = ['w.deleted_at IS NULL'];
    if (filters.keyword) {
      const like = `$${params.push(likePattern(filters.keyword))}`;
      conditions.push(
        `(w.name ILIKE ${like} OR w.publisher ILIKE ${like} OR w.${p}_name ILIKE ${like}
          OR opi.firstname ILIKE ${like} OR opi.lastname ILIKE ${like})`,
      );
    }
    if (filters.recordYears?.length) {
      conditions.push(
        `(EXTRACT(YEAR FROM w.date_publish)::int + ${BUDDHIST_OFFSET}) = ANY($${params.push(filters.recordYears)}::int[])`,
      );
    }
    if (filters.ownerIds?.length)
      conditions.push(`w.${p}_user_id = ANY($${params.push(filters.ownerIds)}::int[])`);
    if (filters.impactFactorIds?.length) {
      conditions.push(`w.impact_factor_id = ANY($${params.push(filters.impactFactorIds)}::int[])`);
    }
    if (filters.articleTypeIds?.length && this.cfg.type === 'article') {
      conditions.push(`w.article_type_id = ANY($${params.push(filters.articleTypeIds)}::int[])`);
    }
    if (filters.ids?.length) conditions.push(`w.id = ANY($${params.push(filters.ids)}::int[])`);
    if (filters.memberUserIds?.length) {
      const ref = `$${params.push(filters.memberUserIds)}::int[]`;
      conditions.push(
        `(w.${p}_user_id = ANY(${ref}) OR EXISTS (SELECT 1 FROM work_members wm WHERE wm.work_type = '${this.cfg.type}' AND wm.work_id = w.id AND wm.user_id = ANY(${ref})))`,
      );
    }
    return ` WHERE ${conditions.join(' AND ')}`;
  }

  async index(filters: WorkFilters, paging: Paging, db: Queryable = pool): Promise<Row[]> {
    const params: unknown[] = [];
    const { rows } = await db.query(
      `${this.baseSelect()}${this.where(filters, params)} ORDER BY w.date_publish DESC NULLS LAST, w.id DESC${limitClause(params, paging)}`,
      params,
    );
    return camelRows(rows);
  }

  async count(filters: WorkFilters, db: Queryable = pool): Promise<number> {
    const params: unknown[] = [];
    const p = this.cfg.ownerPrefix;
    const { rows } = await db.query(
      `SELECT COUNT(*) FROM ${this.cfg.table} w LEFT JOIN personnel_info opi ON opi.user_id = w.${p}_user_id${this.where(filters, params)}`,
      params,
    );
    return Number(rows[0]?.count ?? 0);
  }

  async show(id: number, db: Queryable = pool): Promise<Row | null> {
    const { rows } = await db.query(`${this.baseSelect()} WHERE w.id = $1 AND w.deleted_at IS NULL`, [id]);
    return rows[0] ? camelRow(rows[0]) : null;
  }

  async members(workId: number, db: Queryable = pool): Promise<Row[]> {
    const { rows } = await db.query(
      `SELECT m.*, COALESCE(NULLIF(TRIM(CONCAT_WS(' ', pi.firstname, pi.lastname)), ''), m.name) AS person_name,
              pos.name_th AS position_name, pt.name_th AS personnel_type_name
       FROM work_members m
       LEFT JOIN personnel_info pi ON pi.user_id = m.user_id
       LEFT JOIN master_data pos ON pos.id = m.position_id
       LEFT JOIN master_data pt ON pt.id = m.personnel_type_id
       WHERE m.work_type = $1 AND m.work_id = $2 ORDER BY m.sort_order, m.id`,
      [this.cfg.type, workId],
    );
    return camelRows(rows);
  }

  async create(
    data: Row,
    owner: WorkOwnerInput,
    members: WorkMemberInput[],
    createdBy: number | null,
    db: Queryable = pool,
  ): Promise<number> {
    const p = this.cfg.ownerPrefix;
    const names = [
      ...this.cfg.columns.map((c) => c.column),
      `${p}_user_id`,
      `${p}_prefix_id`,
      `${p}_personnel_type_id`,
      `${p}_name`,
      'created_by',
    ];
    const values: unknown[] = [
      ...this.cfg.columns.map((c) => coerce(c.type, data[c.field])),
      owner.userId,
      owner.prefixId,
      owner.personnelTypeId,
      owner.name,
      createdBy,
    ];
    const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
    const { rows } = await db.query(
      `INSERT INTO ${this.cfg.table} (${names.join(', ')}) VALUES (${placeholders}) RETURNING id`,
      values,
    );
    const id = requireRow(rows, `INSERT INTO ${this.cfg.table}`).id as number;
    await this.setMembers(id, members, db);
    return id;
  }

  async update(
    id: number,
    data: Row,
    owner: WorkOwnerInput,
    members: WorkMemberInput[],
    db: Queryable = pool,
  ): Promise<boolean> {
    const p = this.cfg.ownerPrefix;
    const values: unknown[] = [];
    const sets = this.cfg.columns
      .filter((c) => data[c.field] !== undefined)
      .map((c) => `${c.column} = $${values.push(coerce(c.type, data[c.field]))}`);
    sets.push(`${p}_user_id = $${values.push(owner.userId)}`);
    sets.push(`${p}_prefix_id = $${values.push(owner.prefixId)}`);
    sets.push(`${p}_personnel_type_id = $${values.push(owner.personnelTypeId)}`);
    sets.push(`${p}_name = $${values.push(owner.name)}`);
    sets.push('updated_at = NOW()');
    const { rowCount } = await db.query(
      `UPDATE ${this.cfg.table} SET ${sets.join(', ')} WHERE id = $${values.push(id)} AND deleted_at IS NULL`,
      values,
    );
    if (!rowCount) return false;
    await this.setMembers(id, members, db);
    return true;
  }

  async setMembers(workId: number, members: WorkMemberInput[], db: Queryable = pool): Promise<void> {
    await db.query('DELETE FROM work_members WHERE work_type = $1 AND work_id = $2', [this.cfg.type, workId]);
    for (const [index, member] of members.entries()) {
      await db.query(
        `INSERT INTO work_members (work_type, work_id, member_role, user_id, position_id, personnel_type_id, name, sort_order)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          this.cfg.type,
          workId,
          member.role,
          member.userId,
          member.positionId,
          member.personnelTypeId,
          member.name,
          index,
        ],
      );
    }
  }

  async softDelete(id: number, db: Queryable = pool): Promise<boolean> {
    const { rowCount } = await db.query(
      `UPDATE ${this.cfg.table} SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1 AND deleted_at IS NULL`,
      [id],
    );
    return (rowCount ?? 0) > 0;
  }

  async owners(db: Queryable = pool): Promise<{ id: number; name: string }[]> {
    const p = this.cfg.ownerPrefix;
    const { rows } = await db.query(
      `SELECT DISTINCT w.${p}_user_id AS id, TRIM(CONCAT_WS(' ', pi.firstname, pi.lastname)) AS name
       FROM ${this.cfg.table} w JOIN personnel_info pi ON pi.user_id = w.${p}_user_id
       WHERE w.deleted_at IS NULL ORDER BY name`,
    );
    return rows.map((row) => ({ id: row.id as number, name: row.name as string }));
  }

  async years(db: Queryable = pool): Promise<number[]> {
    const { rows } = await db.query(
      `SELECT DISTINCT (EXTRACT(YEAR FROM date_publish)::int + ${BUDDHIST_OFFSET}) AS year
       FROM ${this.cfg.table} WHERE deleted_at IS NULL AND date_publish IS NOT NULL ORDER BY year DESC`,
    );
    return rows.map((row) => Number(row.year));
  }

  async countByYear(yearSql: string, years: number[], db: Queryable = pool): Promise<Map<number, number>> {
    const { rows } = await db.query(
      `SELECT ${yearSql} AS year, COUNT(*) AS total FROM ${this.cfg.table} w
       WHERE w.deleted_at IS NULL AND w.date_publish IS NOT NULL AND ${yearSql} = ANY($1::int[])
       GROUP BY 1`,
      [years],
    );
    return new Map(rows.map((row) => [Number(row.year), Number(row.total)]));
  }
}

export const researchRepository = new WorkRepository('research');
export const articleRepository = new WorkRepository('article');
export const textbookRepository = new WorkRepository('textbook');

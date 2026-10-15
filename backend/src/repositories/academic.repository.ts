import pool from '../database';
import { Queryable, Row } from '../types/database.types';
import { Paging } from '../types/pagination.types';
import { sqlYearBE } from '../utils/dates';
import { limitClause } from '../utils/paging';
import { camelRow, camelRows, requireRow } from '../utils/rows';
import { likePattern } from '../utils/text';
import { coerce, col, ColumnSpec } from './subResource.repository';

export interface AcademicFilters {
  keyword?: string | undefined;
  educationYears?: number[] | undefined;
  budgetSourceIds?: number[] | undefined;
  ownerIds?: number[] | undefined;
}

export const ACADEMIC_COLUMNS: ColumnSpec[] = [
  col('budgetSourceId', 'id'),
  col('name', 'text'),
  col('dateStart', 'timestamp'),
  col('dateEnd', 'timestamp'),
  col('ownerId', 'id', 'owner_user_id'),
  col('rounds', 'json'),
  col('targets', 'json'),
  col('location', 'text'),
  col('subDistrictId', 'id'),
  col('districtId', 'id'),
  col('provinceId', 'id'),
  col('receiveBudget', 'number'),
  col('useBudget', 'number'),
  col('objective', 'text'),
  col('benefit', 'text'),
  col('suggestion', 'text'),
  col('satisfaction', 'text'),
  col('teachingIntegration', 'text'),
  col('cultureIntegration', 'text'),
  col('researchIntegration', 'text'),
  col('reason', 'text'),
  col('participant', 'int'),
  col('revenue', 'number'),
  col('receiveEducationFundCount', 'int'),
  col('receiveEducationFundAlumniCount', 'int'),
  col('trainingAlumniList', 'json'),
  col('traingingSiteCount', 'int', 'training_site_count'),
  col('operationTrainingSiteName', 'text'),
  col('satisfactionOperationAvg', 'text'),
  col('satisfactionTheoryAvg', 'text'),
  col('satisfactionOverallAvg', 'text'),
];

const EDUCATION_YEAR_SQL = sqlYearBE('a.date_start', 'education');

const SELECT = `
  SELECT a.*, a.created_at AS date_created, a.updated_at AS date_updated,
         ${EDUCATION_YEAR_SQL} AS education_year_be,
         bs.name_th AS budget_source, bs.code AS budget_source_code,
         TRIM(CONCAT_WS(' ', opf.name_th, opi.firstname, opi.lastname)) AS owner
  FROM academic_services a
  LEFT JOIN master_data bs ON bs.id = a.budget_source_id
  LEFT JOIN personnel_info opi ON opi.user_id = a.owner_user_id
  LEFT JOIN master_data opf ON opf.id = opi.prefix_id`;

function where(filters: AcademicFilters, params: unknown[]): string {
  const conditions = ['a.deleted_at IS NULL'];
  if (filters.keyword) {
    const like = `$${params.push(likePattern(filters.keyword))}`;
    conditions.push(`(a.name ILIKE ${like} OR opi.firstname ILIKE ${like} OR opi.lastname ILIKE ${like})`);
  }
  if (filters.educationYears?.length) {
    conditions.push(`${EDUCATION_YEAR_SQL} = ANY($${params.push(filters.educationYears)}::int[])`);
  }
  if (filters.budgetSourceIds?.length) {
    conditions.push(`a.budget_source_id = ANY($${params.push(filters.budgetSourceIds)}::int[])`);
  }
  if (filters.ownerIds?.length)
    conditions.push(`a.owner_user_id = ANY($${params.push(filters.ownerIds)}::int[])`);
  return ` WHERE ${conditions.join(' AND ')}`;
}

export class AcademicRepository {
  async index(filters: AcademicFilters, paging: Paging, db: Queryable = pool): Promise<Row[]> {
    const params: unknown[] = [];
    const { rows } = await db.query(
      `${SELECT}${where(filters, params)} ORDER BY a.date_start DESC NULLS LAST, a.id DESC${limitClause(params, paging)}`,
      params,
    );
    return camelRows(rows);
  }

  async count(filters: AcademicFilters, db: Queryable = pool): Promise<number> {
    const params: unknown[] = [];
    const { rows } = await db.query(
      `SELECT COUNT(*) FROM academic_services a LEFT JOIN personnel_info opi ON opi.user_id = a.owner_user_id${where(filters, params)}`,
      params,
    );
    return Number(rows[0]?.count ?? 0);
  }

  async show(id: number, db: Queryable = pool): Promise<Row | null> {
    const { rows } = await db.query(`${SELECT} WHERE a.id = $1 AND a.deleted_at IS NULL`, [id]);
    return rows[0] ? camelRow(rows[0]) : null;
  }

  async create(data: Row, createdBy: number | null, db: Queryable = pool): Promise<number> {
    const names = [...ACADEMIC_COLUMNS.map((c) => c.column), 'created_by'];
    const values: unknown[] = [...ACADEMIC_COLUMNS.map((c) => coerce(c.type, data[c.field])), createdBy];
    const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
    const { rows } = await db.query(
      `INSERT INTO academic_services (${names.join(', ')}) VALUES (${placeholders}) RETURNING id`,
      values,
    );
    return requireRow(rows, 'INSERT INTO academic_services').id as number;
  }

  async update(id: number, data: Row, db: Queryable = pool): Promise<boolean> {
    const values: unknown[] = [];
    const sets = ACADEMIC_COLUMNS.filter((c) => data[c.field] !== undefined).map(
      (c) => `${c.column} = $${values.push(coerce(c.type, data[c.field]))}`,
    );
    sets.push('updated_at = NOW()');
    const { rowCount } = await db.query(
      `UPDATE academic_services SET ${sets.join(', ')} WHERE id = $${values.push(id)} AND deleted_at IS NULL`,
      values,
    );
    return (rowCount ?? 0) > 0;
  }

  async softDelete(id: number, db: Queryable = pool): Promise<boolean> {
    const { rowCount } = await db.query(
      'UPDATE academic_services SET deleted_at = NOW(), updated_at = NOW() WHERE id = $1 AND deleted_at IS NULL',
      [id],
    );
    return (rowCount ?? 0) > 0;
  }

  async owners(keyword: string | undefined, db: Queryable = pool): Promise<{ id: number; name: string }[]> {
    const params: unknown[] = [];
    const like = keyword ? ` AND (pi.firstname ILIKE $1 OR pi.lastname ILIKE $1)` : '';
    if (keyword) params.push(likePattern(keyword));
    const { rows } = await db.query(
      `SELECT DISTINCT a.owner_user_id AS id, TRIM(CONCAT_WS(' ', pi.firstname, pi.lastname)) AS name
       FROM academic_services a JOIN personnel_info pi ON pi.user_id = a.owner_user_id
       WHERE a.deleted_at IS NULL${like} ORDER BY name`,
      params,
    );
    return rows.map((row) => ({ id: row.id as number, name: row.name as string }));
  }

  async summaryByOwner(
    ownerIds: number[],
    yearSql: string,
    years: number[],
    db: Queryable = pool,
  ): Promise<{ ownerId: number; year: number; total: number }[]> {
    const { rows } = await db.query(
      `SELECT a.owner_user_id AS owner_id, ${yearSql} AS year, COUNT(*) AS total
       FROM academic_services a
       WHERE a.deleted_at IS NULL AND a.date_start IS NOT NULL AND a.owner_user_id = ANY($1::int[])
         AND ${yearSql} = ANY($2::int[])
       GROUP BY 1, 2`,
      [ownerIds, years],
    );
    return rows.map((row) => ({
      ownerId: row.owner_id as number,
      year: Number(row.year),
      total: Number(row.total),
    }));
  }

  async summaryByBudgetSource(
    yearSql: string,
    years: number[],
    db: Queryable = pool,
  ): Promise<{ budgetSourceId: number; year: number; total: number; amount: number }[]> {
    const { rows } = await db.query(
      `SELECT a.budget_source_id, ${yearSql} AS year, COUNT(*) AS total,
              COALESCE(SUM(COALESCE(a.receive_budget, a.revenue, 0)), 0) AS amount
       FROM academic_services a
       WHERE a.deleted_at IS NULL AND a.date_start IS NOT NULL AND ${yearSql} = ANY($1::int[])
       GROUP BY 1, 2`,
      [years],
    );
    return rows.map((row) => ({
      budgetSourceId: row.budget_source_id as number,
      year: Number(row.year),
      total: Number(row.total),
      amount: Number(row.amount),
    }));
  }
}

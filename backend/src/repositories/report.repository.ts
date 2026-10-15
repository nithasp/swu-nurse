import pool from '../database';
import { Queryable, Row } from '../types/database.types';
import { Paging } from '../types/pagination.types';
import { limitClause } from '../utils/paging';
import { camelRows } from '../utils/rows';
import { likePattern } from '../utils/text';
import { LATEST_CURRENCY_JOIN } from './personnel.repository';

export interface LeaveReportFilters {
  keyword?: string | undefined;
  agencyIds?: number[] | undefined;
  leaveTypeIds?: number[] | undefined;
  dateStart?: Date | undefined;
  dateEnd?: Date | undefined;
}

export interface TrainingReportFilters {
  agencyIds?: number[] | undefined;
  trainingTypeIds?: number[] | undefined;
  yearSql: string;
  years: number[];
}

const LEAVE_JOINS = `
  JOIN users u ON u.id = l.user_id AND u.deleted_at IS NULL
  JOIN personnel_info pi ON pi.user_id = u.id
  LEFT JOIN master_data pf ON pf.id = pi.prefix_id
  ${LATEST_CURRENCY_JOIN}
  LEFT JOIN master_data ag ON ag.id = cur.agency_id`;

function leaveWhere(filters: LeaveReportFilters, params: unknown[]): string {
  const conditions = ['1 = 1'];
  if (filters.keyword) {
    const like = `$${params.push(likePattern(filters.keyword))}`;
    conditions.push(
      `(pi.firstname ILIKE ${like} OR pi.lastname ILIKE ${like} OR pi.firstname_en ILIKE ${like} OR pi.lastname_en ILIKE ${like})`,
    );
  }
  if (filters.agencyIds?.length)
    conditions.push(`cur.agency_id = ANY($${params.push(filters.agencyIds)}::int[])`);
  if (filters.leaveTypeIds?.length)
    conditions.push(`l.leave_type_id = ANY($${params.push(filters.leaveTypeIds)}::int[])`);
  if (filters.dateStart) conditions.push(`l.date_leave_end >= $${params.push(filters.dateStart)}`);
  if (filters.dateEnd) conditions.push(`l.date_leave_start <= $${params.push(filters.dateEnd)}`);
  return ` WHERE ${conditions.join(' AND ')}`;
}

export class ReportRepository {
  async leaves(
    filters: LeaveReportFilters,
    paging: Paging,
    db: Queryable = pool,
  ): Promise<{ items: Row[]; total: number }> {
    const params: unknown[] = [];
    const where = leaveWhere(filters, params);
    const listParams = [...params];
    const [{ rows }, count] = await Promise.all([
      db.query(
        `SELECT l.id, l.leave_type_id, l.leave_range_type, l.date_leave_start, l.date_leave_end, l.remark,
                pf.name_th AS prefix, pf.name_en AS prefix_en, pi.firstname, pi.lastname, pi.firstname_en, pi.lastname_en,
                pi.date_started_at_swu, lt.name_th AS leave_type, ag.name_th AS agency
         FROM personnel_leaves l ${LEAVE_JOINS}
         LEFT JOIN master_data lt ON lt.id = l.leave_type_id
         ${where} ORDER BY l.date_leave_start DESC NULLS LAST, l.id DESC${limitClause(listParams, paging)}`,
        listParams,
      ),
      db.query(`SELECT COUNT(*) FROM personnel_leaves l ${LEAVE_JOINS}${where}`, params),
    ]);
    return { items: camelRows(rows), total: Number(count.rows[0]?.count ?? 0) };
  }

  // One row per person with at least one training in the year range, plus a count per year.
  async trainings(
    filters: TrainingReportFilters,
    paging: Paging,
    db: Queryable = pool,
  ): Promise<{ items: Row[]; total: number }> {
    const params: unknown[] = [filters.years];
    const conditions = ['t.date_training_start IS NOT NULL', `${filters.yearSql} = ANY($1::int[])`];
    if (filters.agencyIds?.length)
      conditions.push(`cur.agency_id = ANY($${params.push(filters.agencyIds)}::int[])`);
    if (filters.trainingTypeIds?.length) {
      conditions.push(`t.training_type_id = ANY($${params.push(filters.trainingTypeIds)}::int[])`);
    }
    const source = `
      FROM personnel_trainings t
      JOIN users u ON u.id = t.user_id AND u.deleted_at IS NULL
      JOIN personnel_info pi ON pi.user_id = u.id
      ${LATEST_CURRENCY_JOIN}
      WHERE ${conditions.join(' AND ')}`;
    const listParams = [...params];
    const [{ rows }, count] = await Promise.all([
      db.query(
        `WITH per_year AS (
           SELECT u.id AS user_id, ${filters.yearSql} AS year, COUNT(*) AS year_total ${source}
           GROUP BY u.id, ${filters.yearSql}
         ),
         persons AS (
           SELECT user_id, json_object_agg(year, year_total) AS stats FROM per_year GROUP BY user_id
         )
         SELECT u.id, pf.name_th AS prefix, pi.firstname AS first_name, pi.lastname AS last_name,
                pos.name_th AS position, ap.name_th AS academic_position, edu.name_th AS education_cert,
                pi.date_started_at_swu AS date_training_start, p.stats
         FROM persons p
         JOIN users u ON u.id = p.user_id
         JOIN personnel_info pi ON pi.user_id = u.id
         LEFT JOIN master_data pf ON pf.id = pi.prefix_id
         ${LATEST_CURRENCY_JOIN}
         LEFT JOIN master_data pos ON pos.id = cur.position_id
         LEFT JOIN master_data ap ON ap.id = cur.academic_position_id
         LEFT JOIN LATERAL (
           SELECT ec.name_th FROM personnel_educations e
           JOIN master_data lv ON lv.id = e.education_level_id
           LEFT JOIN master_data ec ON ec.id = e.education_certification_id
           WHERE e.user_id = u.id ORDER BY lv.sort_order DESC, e.id DESC LIMIT 1
         ) edu ON TRUE
         ORDER BY pi.firstname, pi.lastname, u.id${limitClause(listParams, paging)}`,
        listParams,
      ),
      db.query(`SELECT COUNT(DISTINCT u.id) ${source}`, params),
    ]);
    return { items: camelRows(rows), total: Number(count.rows[0]?.count ?? 0) };
  }
}

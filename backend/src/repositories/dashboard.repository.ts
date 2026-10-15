import pool from '../database';
import { Queryable, Row } from '../types/database.types';
import { camelRows } from '../utils/rows';
import { LATEST_CURRENCY_JOIN } from './personnel.repository';

const ACTIVE = 'u.deleted_at IS NULL AND u.is_system = FALSE AND u.enabled = TRUE';

const PERSONNEL_WITH_RATE = `FROM users u JOIN personnel_info pi ON pi.user_id = u.id ${LATEST_CURRENCY_JOIN} WHERE ${ACTIVE}`;

export class DashboardRepository {
  async personnelByAgency(db: Queryable = pool): Promise<{ agencyId: number | null; total: number }[]> {
    const { rows } = await db.query(
      `SELECT cur.agency_id, COUNT(*) AS total ${PERSONNEL_WITH_RATE} GROUP BY cur.agency_id`,
    );
    return rows.map((row) => ({
      agencyId: (row.agency_id as number | null) ?? null,
      total: Number(row.total),
    }));
  }

  // Each person counts once, under the highest education level they hold.
  async personnelByEducationLevel(db: Queryable = pool): Promise<Row[]> {
    const { rows } = await db.query(
      `SELECT pi.personnel_type_id, top.education_level_id, COUNT(*) AS total
       FROM users u
       JOIN personnel_info pi ON pi.user_id = u.id
       LEFT JOIN LATERAL (
         SELECT e.education_level_id FROM personnel_educations e
         JOIN master_data lv ON lv.id = e.education_level_id
         WHERE e.user_id = u.id ORDER BY lv.sort_order DESC, e.id DESC LIMIT 1
       ) top ON TRUE
       WHERE ${ACTIVE}
       GROUP BY pi.personnel_type_id, top.education_level_id`,
    );
    return camelRows(rows);
  }

  async personnelByAcademicPosition(db: Queryable = pool): Promise<Row[]> {
    const { rows } = await db.query(
      `SELECT pi.personnel_type_id, cur.academic_position_id, COUNT(*) AS total ${PERSONNEL_WITH_RATE}
       GROUP BY pi.personnel_type_id, cur.academic_position_id`,
    );
    return camelRows(rows);
  }

  async personnelNames(userIds: number[], db: Queryable = pool): Promise<Map<number, string>> {
    if (!userIds.length) return new Map();
    const { rows } = await db.query(
      `SELECT u.id, TRIM(CONCAT_WS(' ', pi.firstname, pi.lastname)) AS name
       FROM users u JOIN personnel_info pi ON pi.user_id = u.id WHERE u.id = ANY($1::int[])`,
      [userIds],
    );
    return new Map(rows.map((row) => [row.id as number, row.name as string]));
  }

  async personnelInAgency(agencyId: number, db: Queryable = pool): Promise<number[]> {
    const { rows } = await db.query(
      `SELECT u.id ${PERSONNEL_WITH_RATE} AND cur.agency_id = $1 ORDER BY u.id`,
      [agencyId],
    );
    return rows.map((row) => row.id as number);
  }

  // Research counts per leader/member and year, for the "per lecturer" comparison.
  async researchCountsByPerson(
    yearSql: string,
    years: number[],
    userIds: number[],
    researchIds: number[],
    db: Queryable = pool,
  ): Promise<{ userId: number; year: number; total: number }[]> {
    const yearExpr = yearSql.replace(/w\.date_publish/g, 'i.date_publish');
    const { rows } = await db.query(
      `WITH involvement AS (
         SELECT r.id AS research_id, r.leader_user_id AS user_id, r.date_publish FROM researches r
         WHERE r.deleted_at IS NULL AND r.leader_user_id IS NOT NULL
         UNION
         SELECT r.id, m.user_id, r.date_publish FROM researches r
         JOIN work_members m ON m.work_type = 'research' AND m.work_id = r.id AND m.user_id IS NOT NULL
         WHERE r.deleted_at IS NULL
       )
       SELECT i.user_id, ${yearExpr} AS year, COUNT(DISTINCT i.research_id) AS total
       FROM involvement i
       WHERE i.user_id = ANY($1::int[]) AND i.date_publish IS NOT NULL
         AND ${yearExpr} = ANY($2::int[])
         AND ($3::int[] IS NULL OR i.research_id = ANY($3::int[]))
       GROUP BY 1, 2`,
      [userIds, years, researchIds.length ? researchIds : null],
    );
    return rows.map((row) => ({
      userId: row.user_id as number,
      year: Number(row.year),
      total: Number(row.total),
    }));
  }

  async researchCountsByAgency(
    yearSql: string,
    years: number[],
    researchIds: number[],
    db: Queryable = pool,
  ): Promise<{ agencyId: number | null; year: number; total: number }[]> {
    const yearExpr = yearSql.replace(/w\.date_publish/g, 'r.date_publish');
    const { rows } = await db.query(
      `SELECT cur.agency_id, ${yearExpr} AS year, COUNT(*) AS total
       FROM researches r
       LEFT JOIN users u ON u.id = r.leader_user_id
       ${LATEST_CURRENCY_JOIN}
       WHERE r.deleted_at IS NULL AND r.date_publish IS NOT NULL
         AND ${yearExpr} = ANY($1::int[])
         AND ($2::int[] IS NULL OR r.id = ANY($2::int[]))
       GROUP BY 1, 2`,
      [years, researchIds.length ? researchIds : null],
    );
    return rows.map((row) => ({
      agencyId: (row.agency_id as number | null) ?? null,
      year: Number(row.year),
      total: Number(row.total),
    }));
  }

  async fundingByYear(
    yearSql: string,
    years: number[],
    db: Queryable = pool,
  ): Promise<{ scope: string; year: number; amount: number; total: number }[]> {
    const yearExpr = yearSql.replace(/w\.date_publish/g, 'r.date_publish');
    const { rows } = await db.query(
      `SELECT COALESCE(f.extra->>'scope', 'external') AS scope, ${yearExpr} AS year,
              COALESCE(SUM(r.budget_amount), 0) AS amount, COUNT(*) AS total
       FROM researches r LEFT JOIN master_data f ON f.id = r.funding_id
       WHERE r.deleted_at IS NULL AND r.date_publish IS NOT NULL AND ${yearExpr} = ANY($1::int[])
       GROUP BY 1, 2`,
      [years],
    );
    return rows.map((row) => ({
      scope: row.scope as string,
      year: Number(row.year),
      amount: Number(row.amount),
      total: Number(row.total),
    }));
  }
}

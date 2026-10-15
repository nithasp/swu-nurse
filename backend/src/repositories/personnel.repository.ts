import pool from '../database';
import { Queryable, Row } from '../types/database.types';
import { Paging } from '../types/pagination.types';
import { limitClause } from '../utils/paging';
import { camelRow, camelRows } from '../utils/rows';
import { likePattern } from '../utils/text';
import { col, ColumnSpec, coerce } from './subResource.repository';

export interface PersonnelFilters {
  keyword?: string | undefined;
  agencyIds?: number[] | undefined;
  personnelStatusIds?: number[] | undefined;
  personnelTypeIds?: number[] | undefined;
  dateStartedAtSwuA?: Date | undefined;
  dateStartedAtSwuB?: Date | undefined;
  userIds?: number[] | undefined;
  enabledOnly?: boolean | undefined;
}

export const PERSONNEL_INFO_COLUMNS: ColumnSpec[] = [
  col('prefixId', 'id'),
  col('internalPrefixId', 'id'),
  col('firstname', 'text'),
  col('middlename', 'text'),
  col('lastname', 'text'),
  col('firstnameEn', 'text'),
  col('middlenameEn', 'text'),
  col('lastnameEn', 'text'),
  col('gender', 'text'),
  col('citizenId', 'text'),
  col('dateStarted', 'timestamp'),
  col('dateStartedGov', 'timestamp'),
  col('personnelStatusId', 'id'),
  col('professtionalLicenseNo', 'text', 'professional_license_no'),
  col('dateOfRetirement', 'timestamp'),
  col('passportNo', 'text'),
  col('dateStartedAtSwu', 'timestamp'),
  col('personnelTypeId', 'id'),
  col('dateReportToWork', 'timestamp'),
  col('nursingMembershipNo', 'text'),
  col('dateNursingMembershipExpired', 'timestamp'),
  col('reasonForRetirement', 'text'),
  col('detailForRetirement', 'text'),
  col('imageId', 'id'),
  col('nursingAssociationNo', 'text'),
  col('nursingAssociationExpireType', 'int'),
  col('dateNursingAssociationExpired', 'timestamp'),
];

// The latest rate-holding record decides which agency/position a person currently belongs to.
export const LATEST_CURRENCY_JOIN = `
  LEFT JOIN LATERAL (
    SELECT c.* FROM personnel_currencies c WHERE c.user_id = u.id
    ORDER BY c.placement_date DESC NULLS LAST, c.id DESC LIMIT 1
  ) cur ON TRUE`;

const LIST_SELECT = `
  SELECT u.id, u.username, u.enabled,
         pi.firstname, pi.middlename, pi.lastname, pi.firstname_en, pi.middlename_en, pi.lastname_en,
         pi.citizen_id, pi.date_started_at_swu, pi.personnel_status_id, pi.personnel_type_id, pi.gender,
         pf.name_th AS prefix, pf.name_en AS prefix_en,
         ps.name_th AS personnel_status, pt.name_th AS personnel_type,
         ph.date_of_birth,
         cur.agency_id, ag.name_th AS agency, cur.position_id, pos.name_th AS position,
         cur.academic_position_id, ap.name_th AS academic_position, cur.division_id, dv.name_th AS division
  FROM users u
  JOIN personnel_info pi ON pi.user_id = u.id
  LEFT JOIN master_data pf ON pf.id = pi.prefix_id
  LEFT JOIN master_data ps ON ps.id = pi.personnel_status_id
  LEFT JOIN master_data pt ON pt.id = pi.personnel_type_id
  LEFT JOIN personnel_history ph ON ph.user_id = u.id
  ${LATEST_CURRENCY_JOIN}
  LEFT JOIN master_data ag ON ag.id = cur.agency_id
  LEFT JOIN master_data pos ON pos.id = cur.position_id
  LEFT JOIN master_data ap ON ap.id = cur.academic_position_id
  LEFT JOIN master_data dv ON dv.id = cur.division_id`;

export function personnelWhere(filters: PersonnelFilters, params: unknown[]): string {
  const conditions = ['u.deleted_at IS NULL', 'u.is_system = FALSE'];
  if (filters.enabledOnly) conditions.push('u.enabled = TRUE');
  if (filters.keyword) {
    const like = `$${params.push(likePattern(filters.keyword))}`;
    conditions.push(
      `(pi.firstname ILIKE ${like} OR pi.lastname ILIKE ${like} OR pi.firstname_en ILIKE ${like} OR pi.lastname_en ILIKE ${like}
        OR pi.citizen_id ILIKE ${like} OR u.username ILIKE ${like} OR (pi.firstname || ' ' || pi.lastname) ILIKE ${like})`,
    );
  }
  if (filters.agencyIds?.length)
    conditions.push(`cur.agency_id = ANY($${params.push(filters.agencyIds)}::int[])`);
  if (filters.personnelStatusIds?.length) {
    conditions.push(`pi.personnel_status_id = ANY($${params.push(filters.personnelStatusIds)}::int[])`);
  }
  if (filters.personnelTypeIds?.length) {
    conditions.push(`pi.personnel_type_id = ANY($${params.push(filters.personnelTypeIds)}::int[])`);
  }
  if (filters.dateStartedAtSwuA)
    conditions.push(`pi.date_started_at_swu >= $${params.push(filters.dateStartedAtSwuA)}`);
  if (filters.dateStartedAtSwuB)
    conditions.push(`pi.date_started_at_swu <= $${params.push(filters.dateStartedAtSwuB)}`);
  if (filters.userIds?.length) conditions.push(`u.id = ANY($${params.push(filters.userIds)}::int[])`);
  return ` WHERE ${conditions.join(' AND ')}`;
}

export class PersonnelRepository {
  async index(filters: PersonnelFilters, paging: Paging, db: Queryable = pool): Promise<Row[]> {
    const params: unknown[] = [];
    const { rows } = await db.query(
      `${LIST_SELECT}${personnelWhere(filters, params)} ORDER BY u.id ASC${limitClause(params, paging)}`,
      params,
    );
    return camelRows(rows);
  }

  async count(filters: PersonnelFilters, db: Queryable = pool): Promise<number> {
    const params: unknown[] = [];
    const { rows } = await db.query(
      `SELECT COUNT(*) FROM users u JOIN personnel_info pi ON pi.user_id = u.id ${LATEST_CURRENCY_JOIN}${personnelWhere(filters, params)}`,
      params,
    );
    return Number(rows[0]?.count ?? 0);
  }

  async summary(id: number, db: Queryable = pool): Promise<Row | null> {
    const { rows } = await db.query(`${LIST_SELECT} WHERE u.id = $1 AND u.deleted_at IS NULL`, [id]);
    return rows[0] ? camelRow(rows[0]) : null;
  }

  async info(userId: number, db: Queryable = pool): Promise<Row | null> {
    const { rows } = await db.query(
      `SELECT pi.*, f.url AS image_url, f.storage_key AS image_key, f.storage_driver AS image_driver,
              cv.filename AS cv_filename, cv.url AS cv_url, cv.storage_key AS cv_key, cv.storage_driver AS cv_driver
       FROM personnel_info pi
       LEFT JOIN files f ON f.id = pi.image_id
       LEFT JOIN files cv ON cv.id = pi.cv_file_id
       WHERE pi.user_id = $1`,
      [userId],
    );
    return rows[0] ? camelRow(rows[0]) : null;
  }

  async upsertInfo(userId: number, info: Row, db: Queryable = pool): Promise<void> {
    const present = PERSONNEL_INFO_COLUMNS.filter((c) => info[c.field] !== undefined);
    const names = ['user_id', ...present.map((c) => c.column)];
    const values: unknown[] = [userId, ...present.map((c) => coerce(c.type, info[c.field]))];
    const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
    const updates = present.map((c) => `${c.column} = EXCLUDED.${c.column}`);
    updates.push('updated_at = NOW()');
    await db.query(
      `INSERT INTO personnel_info (${names.join(', ')}) VALUES (${placeholders})
       ON CONFLICT (user_id) DO UPDATE SET ${updates.join(', ')}`,
      values,
    );
  }

  async setCv(userId: number, fileId: number | null, db: Queryable = pool): Promise<void> {
    await db.query('UPDATE personnel_info SET cv_file_id = $2, updated_at = NOW() WHERE user_id = $1', [
      userId,
      fileId,
    ]);
  }

  async setImage(userId: number, fileId: number | null, db: Queryable = pool): Promise<void> {
    await db.query('UPDATE personnel_info SET image_id = $2, updated_at = NOW() WHERE user_id = $1', [
      userId,
      fileId,
    ]);
  }

  async shortList(
    keyword: string | undefined,
    paging: Paging,
    db: Queryable = pool,
  ): Promise<{ items: Row[]; total: number }> {
    const params: unknown[] = [];
    const filters: PersonnelFilters = { keyword, enabledOnly: true };
    const [{ rows }, total] = await Promise.all([
      db.query(
        `SELECT u.id, pi.firstname, pi.lastname, pf.name_th AS prefix
         FROM users u JOIN personnel_info pi ON pi.user_id = u.id
         LEFT JOIN master_data pf ON pf.id = pi.prefix_id ${LATEST_CURRENCY_JOIN}
         ${personnelWhere(filters, params)} ORDER BY pi.firstname, pi.lastname${limitClause(params, paging)}`,
        params,
      ),
      this.count(filters, db),
    ]);
    return { items: camelRows(rows), total };
  }

  async history(userId: number, db: Queryable = pool): Promise<Row | null> {
    const { rows } = await db.query('SELECT * FROM personnel_history WHERE user_id = $1', [userId]);
    return rows[0] ? camelRow(rows[0]) : null;
  }

  async upsertHistory(userId: number, data: Row, db: Queryable = pool): Promise<void> {
    await upsertOneToOne('personnel_history', HISTORY_COLUMNS, userId, data, db);
  }

  async currentAddress(userId: number, db: Queryable = pool): Promise<Row | null> {
    const { rows } = await db.query('SELECT * FROM personnel_current_address WHERE user_id = $1', [userId]);
    return rows[0] ? camelRow(rows[0]) : null;
  }

  async upsertCurrentAddress(userId: number, data: Row, db: Queryable = pool): Promise<void> {
    await upsertOneToOne('personnel_current_address', CURRENT_ADDRESS_COLUMNS, userId, data, db);
  }

  async emergencyContacts(userId: number, db: Queryable = pool): Promise<Row[]> {
    const { rows } = await db.query(
      'SELECT * FROM personnel_emergency_contacts WHERE user_id = $1 ORDER BY id',
      [userId],
    );
    return camelRows(rows);
  }

  async upsertEmergencyContact(userId: number, contact: Row, db: Queryable = pool): Promise<number> {
    const id = Number(contact.id) || 0;
    const values = [
      userId,
      contact.prefix ?? null,
      contact.firstname ?? null,
      contact.middlename ?? null,
      contact.lastname ?? null,
      contact.relationship ?? null,
      JSON.stringify(contact.workplace ?? {}),
      JSON.stringify(contact.currentAddress ?? {}),
    ];
    if (id > 0) {
      const { rows } = await db.query(
        `UPDATE personnel_emergency_contacts SET prefix = $2, firstname = $3, middlename = $4, lastname = $5,
           relationship = $6, workplace = $7::jsonb, current_address = $8::jsonb, updated_at = NOW()
         WHERE user_id = $1 AND id = $9 RETURNING id`,
        [...values, id],
      );
      if (rows[0]) return rows[0].id as number;
    }
    const { rows } = await db.query(
      `INSERT INTO personnel_emergency_contacts (user_id, prefix, firstname, middlename, lastname, relationship, workplace, current_address)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8::jsonb) RETURNING id`,
      values,
    );
    return rows[0]?.id as number;
  }

  async deleteEmergencyContact(userId: number, id: number, db: Queryable = pool): Promise<boolean> {
    const { rowCount } = await db.query(
      'DELETE FROM personnel_emergency_contacts WHERE user_id = $1 AND id = $2',
      [userId, id],
    );
    return (rowCount ?? 0) > 0;
  }
}

export const HISTORY_COLUMNS: ColumnSpec[] = [
  col('dateOfBirth', 'timestamp'),
  col('nationalityId', 'id'),
  col('religionId', 'id'),
  col('ethnicityId', 'id'),
  col('dateOfRetirement', 'timestamp'),
  col('maritalStatusId', 'id'),
  col('numberOfSibling', 'int'),
  col('bloodTypeId', 'id'),
  col('bloodTypeRhId', 'id'),
  col('militaryServiceStatusId', 'id'),
  col('chronicDisease', 'text'),
  col('orderInSibling', 'int'),
];

export const CURRENT_ADDRESS_COLUMNS: ColumnSpec[] = [
  col('houseNo', 'text'),
  col('village', 'text'),
  col('building', 'text'),
  col('floor', 'text'),
  col('soi', 'text'),
  col('moo', 'text'),
  col('room', 'text'),
  col('street', 'text'),
  col('subDistrictId', 'id'),
  col('districtId', 'id'),
  col('provinceId', 'id'),
  col('zipcode', 'text'),
  col('didNumber', 'text'),
  col('tel', 'text'),
  col('fax', 'text'),
  col('website', 'text'),
  col('universityTel', 'text'),
  col('internalUniversityTel', 'text'),
  col('internalUniversityTelConnect', 'text'),
  col('contactTel', 'text'),
  col('mobileNumber', 'text'),
  col('buasriID', 'text', 'buasri_id'),
  col('primaryEmail', 'text'),
  col('secondaryEmail', 'text'),
];

async function upsertOneToOne(
  table: string,
  columns: ColumnSpec[],
  userId: number,
  data: Row,
  db: Queryable,
): Promise<void> {
  const present = columns.filter((c) => data[c.field] !== undefined);
  const names = ['user_id', ...present.map((c) => c.column)];
  const values: unknown[] = [userId, ...present.map((c) => coerce(c.type, data[c.field]))];
  const placeholders = values.map((_, i) => `$${i + 1}`).join(', ');
  const updates = present.map((c) => `${c.column} = EXCLUDED.${c.column}`);
  updates.push('updated_at = NOW()');
  await db.query(
    `INSERT INTO ${table} (${names.join(', ')}) VALUES (${placeholders})
     ON CONFLICT (user_id) DO UPDATE SET ${updates.join(', ')}`,
    values,
  );
}

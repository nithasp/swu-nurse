import pool from '../database';
import { SessionSource } from '../types/auth.types';
import { Queryable } from '../types/database.types';
import { requireRow } from '../utils/rows';
import { clip } from '../utils/text';

export interface SessionRecord {
  id: string;
  userId: number;
  isDemo: boolean;
  expiresAt: Date;
}

export class SessionRepository {
  async create(
    userId: number,
    isDemo: boolean,
    expiresAt: Date,
    source: SessionSource,
    db: Queryable = pool,
  ): Promise<string> {
    const { rows } = await db.query(
      `INSERT INTO sessions (user_id, is_demo, ip_address, user_agent, expires_at)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [userId, isDemo, clip(source.ipAddress, 45), clip(source.userAgent, 255), expiresAt],
    );
    return requireRow(rows, 'INSERT INTO sessions').id as string;
  }

  async findActive(id: string, db: Queryable = pool): Promise<SessionRecord | null> {
    const { rows } = await db.query(
      `SELECT s.id, s.user_id, s.is_demo, s.expires_at FROM sessions s
       JOIN users u ON u.id = s.user_id AND u.deleted_at IS NULL AND u.enabled = TRUE
       WHERE s.id = $1 AND s.revoked_at IS NULL AND s.expires_at > NOW()`,
      [id],
    );
    const row = rows[0];
    return row
      ? {
          id: row.id as string,
          userId: row.user_id as number,
          isDemo: row.is_demo as boolean,
          expiresAt: row.expires_at as Date,
        }
      : null;
  }

  async revoke(id: string, db: Queryable = pool): Promise<number | null> {
    const { rows } = await db.query(
      `UPDATE sessions SET revoked_at = NOW() WHERE id = $1 AND revoked_at IS NULL RETURNING user_id`,
      [id],
    );
    return rows[0] ? (rows[0].user_id as number) : null;
  }

  async revokeAllForUser(userId: number, db: Queryable = pool): Promise<void> {
    await db.query('UPDATE sessions SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL', [
      userId,
    ]);
  }

  async deleteExpired(db: Queryable = pool): Promise<number> {
    const { rowCount } = await db.query(
      `DELETE FROM sessions WHERE expires_at < NOW() - INTERVAL '1 day' OR revoked_at < NOW() - INTERVAL '1 day'`,
    );
    return rowCount ?? 0;
  }
}

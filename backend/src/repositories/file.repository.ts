import pool from '../database';
import { Queryable, Row } from '../types/database.types';
import { StoredFile } from '../types/file.types';
import { requireRow } from '../utils/rows';

export class FileRepository {
  async create(file: Omit<StoredFile, 'id' | 'createdAt'>, db: Queryable = pool): Promise<StoredFile> {
    const { rows } = await db.query(
      `INSERT INTO files (filename, storage_key, storage_driver, url, mime_type, size_bytes, uploaded_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [
        file.filename,
        file.storageKey,
        file.storageDriver,
        file.url,
        file.mimeType,
        file.sizeBytes,
        file.uploadedBy,
      ],
    );
    return toFile(requireRow(rows, 'INSERT INTO files'));
  }

  async findById(id: number, db: Queryable = pool): Promise<StoredFile | null> {
    const { rows } = await db.query('SELECT * FROM files WHERE id = $1', [id]);
    return rows[0] ? toFile(rows[0]) : null;
  }

  async findMany(ids: number[], db: Queryable = pool): Promise<StoredFile[]> {
    if (!ids.length) return [];
    const { rows } = await db.query('SELECT * FROM files WHERE id = ANY($1::int[])', [ids]);
    return rows.map(toFile);
  }

  async delete(id: number, db: Queryable = pool): Promise<StoredFile | null> {
    const { rows } = await db.query('DELETE FROM files WHERE id = $1 RETURNING *', [id]);
    return rows[0] ? toFile(rows[0]) : null;
  }

  async listForEntity(entityType: string, entityId: number, db: Queryable = pool): Promise<StoredFile[]> {
    const { rows } = await db.query(
      `SELECT f.* FROM entity_files ef JOIN files f ON f.id = ef.file_id
       WHERE ef.entity_type = $1 AND ef.entity_id = $2 ORDER BY ef.sort_order, ef.id`,
      [entityType, entityId],
    );
    return rows.map(toFile);
  }

  async listForEntities(
    entityType: string,
    entityIds: number[],
    db: Queryable = pool,
  ): Promise<Map<number, StoredFile[]>> {
    const map = new Map<number, StoredFile[]>();
    if (!entityIds.length) return map;
    const { rows } = await db.query(
      `SELECT ef.entity_id, f.* FROM entity_files ef JOIN files f ON f.id = ef.file_id
       WHERE ef.entity_type = $1 AND ef.entity_id = ANY($2::int[]) ORDER BY ef.sort_order, ef.id`,
      [entityType, entityIds],
    );
    for (const row of rows) {
      const entityId = row.entity_id as number;
      const list = map.get(entityId) ?? [];
      list.push(toFile(row));
      map.set(entityId, list);
    }
    return map;
  }

  async link(entityType: string, entityId: number, fileIds: number[], db: Queryable = pool): Promise<void> {
    for (const [index, fileId] of fileIds.entries()) {
      await db.query(
        `INSERT INTO entity_files (entity_type, entity_id, file_id, sort_order) VALUES ($1, $2, $3, $4)
         ON CONFLICT (entity_type, entity_id, file_id) DO NOTHING`,
        [entityType, entityId, fileId, index],
      );
    }
  }

  async unlink(entityType: string, entityId: number, fileIds: number[], db: Queryable = pool): Promise<void> {
    if (!fileIds.length) return;
    await db.query(
      'DELETE FROM entity_files WHERE entity_type = $1 AND entity_id = $2 AND file_id = ANY($3::int[])',
      [entityType, entityId, fileIds],
    );
  }

  async unlinkAll(entityType: string, entityId: number, db: Queryable = pool): Promise<void> {
    await db.query('DELETE FROM entity_files WHERE entity_type = $1 AND entity_id = $2', [
      entityType,
      entityId,
    ]);
  }
}

function toFile(row: Row): StoredFile {
  return {
    id: row.id as number,
    filename: row.filename as string,
    storageKey: row.storage_key as string,
    storageDriver: row.storage_driver as string,
    url: (row.url as string | null) ?? null,
    mimeType: (row.mime_type as string | null) ?? null,
    sizeBytes: row.size_bytes === null || row.size_bytes === undefined ? null : Number(row.size_bytes),
    uploadedBy: (row.uploaded_by as number | null) ?? null,
    createdAt: row.created_at as Date,
  };
}

import crypto from 'crypto';
import path from 'path';
import { logger } from '../logger';
import { FileRepository } from '../repositories/file.repository';
import { storage } from '../storage';
import { Queryable } from '../types/database.types';
import { FileChange, FileRef, StoredFile } from '../types/file.types';
import { AppError } from '../utils/errors';

const SAFE_NAME = /[^a-zA-Z0-9._-]+/g;
const MAX_FILES_PER_ENTITY = 3;

export interface UploadInput {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  size: number;
  uploadedBy: number | null;
  folder?: string;
}

export function createFileService(files: FileRepository) {
  async function urlOf(file: StoredFile): Promise<string> {
    try {
      return await storage.publicUrl(file.storageKey, file.url);
    } catch (err) {
      logger.warn({ err, fileId: file.id }, 'could not resolve file url');
      return file.url ?? '';
    }
  }

  async function toRef(file: StoredFile): Promise<FileRef> {
    const url = await urlOf(file);
    return { fileId: file.id, filename: file.filename, url, link: url, add: false, delete: false };
  }

  return {
    urlOf,
    toRef,

    async upload(input: UploadInput): Promise<StoredFile & { publicUrl: string }> {
      const ext = path.extname(input.originalName).toLowerCase().slice(0, 10);
      const base =
        path
          .basename(input.originalName, path.extname(input.originalName))
          .replace(SAFE_NAME, '-')
          .slice(0, 60) || 'file';
      const key = `${input.folder ?? 'files'}/${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}-${base}${ext}`;
      const uploaded = await storage.upload(key, input.buffer, input.mimeType);
      const stored = await files.create({
        filename: input.originalName,
        storageKey: uploaded.key,
        storageDriver: storage.name,
        url: uploaded.url,
        mimeType: input.mimeType,
        sizeBytes: input.size,
        uploadedBy: input.uploadedBy,
      });
      return { ...stored, publicUrl: await urlOf(stored) };
    },

    async find(id: number): Promise<StoredFile | null> {
      return files.findById(id);
    },

    async contents(id: number): Promise<{ file: StoredFile; buffer: Buffer }> {
      const file = await files.findById(id);
      if (!file) throw new AppError('ไม่พบไฟล์ที่อัปโหลด', 404, 'not_found');
      return { file, buffer: await storage.download(file.storageKey) };
    },

    async remove(id: number, db?: Queryable): Promise<void> {
      const removed = await files.delete(id, db);
      if (!removed) return;
      storage
        .remove(removed.storageKey)
        .catch((err: unknown) => logger.warn({ err, id }, 'could not remove stored object'));
    },

    async refsFor(entityType: string, entityId: number, db?: Queryable): Promise<FileRef[]> {
      const list = await files.listForEntity(entityType, entityId, db);
      return Promise.all(list.map(toRef));
    },

    async refsForMany(
      entityType: string,
      entityIds: number[],
      db?: Queryable,
    ): Promise<Map<number, FileRef[]>> {
      const map = await files.listForEntities(entityType, entityIds, db);
      const out = new Map<number, FileRef[]>();
      for (const [entityId, list] of map) out.set(entityId, await Promise.all(list.map(toRef)));
      return out;
    },

    // Applies the frontend's {fileId, add, delete} list: adds are linked, deletes are unlinked and
    // the object is removed when nothing else references it.
    async applyChanges(
      entityType: string,
      entityId: number,
      changes: FileChange[] | undefined,
      db?: Queryable,
    ): Promise<void> {
      if (!changes?.length) return;
      const toDelete = changes.filter((c) => c.delete && c.fileId > 0).map((c) => c.fileId);
      const toAdd = changes.filter((c) => !c.delete && c.fileId > 0).map((c) => c.fileId);
      if (toDelete.length) {
        await files.unlink(entityType, entityId, toDelete, db);
        for (const fileId of toDelete) await this.remove(fileId, db);
      }
      if (toAdd.length) {
        const existing = await files.listForEntity(entityType, entityId, db);
        const missing = toAdd.filter((id) => !existing.some((f) => f.id === id));
        if (existing.length + missing.length > MAX_FILES_PER_ENTITY) {
          throw new AppError(`อัปโหลดได้สูงสุด ${MAX_FILES_PER_ENTITY} ไฟล์`, 400);
        }
        const known = await files.findMany(missing, db);
        await files.link(
          entityType,
          entityId,
          known.map((f) => f.id),
          db,
        );
      }
    },

    async removeAllOf(entityType: string, entityId: number, db?: Queryable): Promise<void> {
      const list = await files.listForEntity(entityType, entityId, db);
      await files.unlinkAll(entityType, entityId, db);
      for (const file of list) await this.remove(file.id, db);
    },
  };
}

export type FileService = ReturnType<typeof createFileService>;

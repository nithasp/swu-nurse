import { Request, Response } from 'express';
import { fileService } from '../services';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/errors';
import { currentUserId } from '../utils/request';
import { sendSuccess } from '../utils/response';

const ALLOWED_TYPES = new Set([
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-excel',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

export const upload = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) throw new AppError('กรุณาเลือกไฟล์', 400, 'invalid_request');
  if (!ALLOWED_TYPES.has(req.file.mimetype)) {
    throw new AppError('รองรับเฉพาะไฟล์ .pdf, .docx, .xlsx และรูปภาพ', 400, 'invalid_request');
  }
  const folder = req.file.mimetype.startsWith('image/') ? 'images' : 'documents';
  const stored = await fileService.upload({
    buffer: req.file.buffer,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
    uploadedBy: currentUserId(req),
    folder,
  });
  sendSuccess(
    res,
    { fileId: stored.id, filename: stored.filename, url: stored.publicUrl },
    'อัปโหลดไฟล์สำเร็จ',
    201,
  );
});

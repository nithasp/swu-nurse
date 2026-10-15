import { z } from 'zod';

export const MIN_PASSWORD_LENGTH = 8;

export const asNumber = (value: unknown): unknown =>
  typeof value === 'string' && value.trim() !== '' ? Number(value) : value;

export const positiveInt = z.preprocess(
  asNumber,
  z.number('ต้องเป็นตัวเลข').int('ต้องเป็นจำนวนเต็ม').positive('ต้องมากกว่า 0'),
);

export const idParams = z.object({ id: positiveInt });

export const requiredText = (max: number) =>
  z.string('จำเป็นต้องกรอก').trim().min(1, 'จำเป็นต้องกรอก').max(max, `ต้องไม่เกิน ${max} ตัวอักษร`);

export const optionalText = (max: number) =>
  z
    .union([z.string().trim().max(max, `ต้องไม่เกิน ${max} ตัวอักษร`), z.null()])
    .optional()
    .transform((value) => (value === null || value === undefined ? undefined : value));

export const password = z
  .string('จำเป็นต้องกรอก')
  .min(MIN_PASSWORD_LENGTH, `รหัสผ่านต้องมีอย่างน้อย ${MIN_PASSWORD_LENGTH} ตัวอักษร`)
  .max(128, 'รหัสผ่านต้องไม่เกิน 128 ตัวอักษร');

export const boolish = z.preprocess(
  (value) => value === true || value === 'true' || value === 1 || value === '1',
  z.boolean(),
);

export const idList = z.preprocess((value) => {
  if (Array.isArray(value)) return value.map(Number).filter((n) => Number.isFinite(n) && n > 0);
  if (typeof value === 'string') {
    return value
      .split(',')
      .map((v) => Number(v.trim()))
      .filter((n) => Number.isFinite(n) && n > 0);
  }
  return [];
}, z.array(z.number().int()));

export const fileChangeSchema = z.object({
  fileId: positiveInt,
  add: z.boolean().optional(),
  delete: z.boolean().optional(),
});

export const fileChanges = z.array(fileChangeSchema).optional();

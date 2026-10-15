import { z } from 'zod';
import { idList, MIN_PASSWORD_LENGTH, password, requiredText } from './common.schema';

const looseRecord = z.record(z.string(), z.unknown());

export const personnelCreateSchema = z.object({
  username: requiredText(150),
  password,
  enabled: z.union([z.boolean(), z.number(), z.string()]).optional(),
  roles: idList.default([]),
  info: looseRecord.default({}),
});

export const personnelUpdateSchema = z.object({
  username: requiredText(150).optional(),
  enabled: z.union([z.boolean(), z.number(), z.string()]).optional(),
  roles: idList.optional(),
  info: looseRecord.default({}),
});

export const changePasswordSchema = z
  .object({
    password,
    confirmPassword: z.string('จำเป็นต้องกรอก').min(MIN_PASSWORD_LENGTH, 'รหัสผ่านไม่ตรงกัน'),
  })
  .refine((body) => body.password === body.confirmPassword, {
    error: 'รหัสผ่านไม่ตรงกัน',
    path: ['confirmPassword'],
  });

export const historyUpdateSchema = z.object({
  personnelHistory: looseRecord.optional(),
  currentAddress: looseRecord.optional(),
});

export const emergencySchema = z.object({
  emergencyContacts: z.array(looseRecord).optional(),
  emergencyContact: looseRecord.optional(),
});

export const subResourceBodySchema = looseRecord;

export const importBodySchema = z.object({
  fileId: z.preprocess((v) => Number(v), z.number().int().positive()),
});

import { z } from 'zod';
import { MIN_PASSWORD_LENGTH, password, positiveInt, requiredText } from './common.schema';

export const loginSchema = z.object({
  username: requiredText(150),
  password: z.string('จำเป็นต้องกรอก').min(1, 'จำเป็นต้องกรอก').max(128),
});

export const registerSchema = z
  .object({
    username: requiredText(150).pipe(z.email('รูปแบบอีเมลไม่ถูกต้อง')),
    password,
    confirmPassword: z.string().optional(),
    firstname: requiredText(150),
    lastname: requiredText(150),
  })
  .refine((body) => body.confirmPassword === undefined || body.confirmPassword === body.password, {
    error: 'รหัสผ่านไม่ตรงกัน',
    path: ['confirmPassword'],
  });

export const setPasswordSchema = z
  .object({
    password,
    confirmPassword: z.string('จำเป็นต้องกรอก').min(MIN_PASSWORD_LENGTH, 'รหัสผ่านไม่ตรงกัน'),
  })
  .refine((body) => body.password === body.confirmPassword, {
    error: 'รหัสผ่านไม่ตรงกัน',
    path: ['confirmPassword'],
  });

export const roleQuerySchema = z.object({ roleId: positiveInt });

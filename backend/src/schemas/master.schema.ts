import { z } from 'zod';
import { asNumber, optionalText, requiredText } from './common.schema';

export const masterInputSchema = z.object({
  nameTh: requiredText(255),
  nameEn: optionalText(255),
  amount: z.preprocess(asNumber, z.number().int().min(0).max(100000).nullable().optional()),
  parent: optionalText(50),
});

export type MasterInputBody = z.infer<typeof masterInputSchema>;

import { z } from 'zod';
import { boolish, idList, requiredText } from './common.schema';

export const roleInputSchema = z.object({
  name: requiredText(150),
  enabled: boolish.default(true),
  permissionIds: idList.default([]),
});

export const roleListQuerySchema = z.object({
  keyword: z.string().trim().max(100).optional(),
  enabled: z.string().optional(),
  permissionIds: idList.optional(),
});

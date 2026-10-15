import { Request, Response } from 'express';
import { idParams } from '../schemas/common.schema';
import { roleInputSchema } from '../schemas/role.schema';
import { roleService } from '../services';
import { Role } from '../types/role.types';
import { asyncHandler } from '../utils/asyncHandler';
import { parsePaging } from '../utils/paging';
import { queryIds, queryText } from '../utils/query';
import { sendSuccess } from '../utils/response';
import { parse } from '../utils/validation';

const toRoleRow = (role: Role) => ({
  id: role.id,
  name: role.name,
  enabled: role.enabled,
  isFixed: role.isFixed,
  isDefault: role.isDefault,
  dateUpdated: role.dateUpdated,
  permissions: role.permissions.map((p) => ({ id: p.id, name: p.name })),
});

export const index = asyncHandler(async (req: Request, res: Response) => {
  const enabledText = queryText(req, 'enabled');
  const enabled = enabledText === '1' ? true : enabledText === '0' ? false : undefined;
  const page = await roleService.list(
    { keyword: queryText(req, 'keyword'), enabled, permissionIds: queryIds(req, 'permissionIds') },
    parsePaging(req.query),
  );
  sendSuccess(res, { roles: page.items.map(toRoleRow), total: page.total }, 'สำเร็จ');
});

export const permissions = asyncHandler(async (req: Request, res: Response) => {
  const options = await roleService.permissionOptions(queryText(req, 'keyword'));
  sendSuccess(res, { permission: options.map((p) => ({ id: p.id, name: p.name, code: p.code })) }, 'สำเร็จ');
});

export const show = asyncHandler(async (req: Request, res: Response) => {
  const { id } = parse(idParams, req.params);
  sendSuccess(res, { role: toRoleRow(await roleService.show(id)) }, 'สำเร็จ');
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(roleInputSchema, req.body);
  const role = await roleService.create(input);
  sendSuccess(res, { role: toRoleRow(role) }, 'บันทึกข้อมูลสำเร็จ', 201);
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const { id } = parse(idParams, req.params);
  const input = parse(roleInputSchema, req.body);
  sendSuccess(res, { role: toRoleRow(await roleService.update(id, input)) }, 'บันทึกข้อมูลสำเร็จ');
});

export const destroy = asyncHandler(async (req: Request, res: Response) => {
  const { id } = parse(idParams, req.params);
  await roleService.remove(id);
  sendSuccess(res, null, 'ลบข้อมูลสำเร็จ');
});

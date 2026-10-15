import { Request, Response } from 'express';
import { idParams } from '../schemas/common.schema';
import { subResourceBodySchema } from '../schemas/personnel.schema';
import { academicService } from '../services';
import { Row } from '../types/database.types';
import { asyncHandler } from '../utils/asyncHandler';
import { parsePaging } from '../utils/paging';
import { queryIds, queryText } from '../utils/query';
import { currentUserId } from '../utils/request';
import { sendSuccess } from '../utils/response';
import { parse } from '../utils/validation';

export const listFilters = async (req: Request) => ({
  keyword: queryText(req, 'keyword'),
  educationYears: await academicService.yearsFromMasterIds([
    ...queryIds(req, 'educationYearIds'),
    ...queryIds(req, 'educationYear'),
  ]),
  budgetSourceIds: queryIds(req, 'budgetSourceIds'),
  ownerIds: queryIds(req, 'ownerIds'),
});

export const index = asyncHandler(async (req: Request, res: Response) => {
  const page = await academicService.list(await listFilters(req), parsePaging(req.query));
  sendSuccess(res, { academicServices: page.items, total: page.total }, 'สำเร็จ');
});

export const owners = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, { owners: await academicService.owners(queryText(req, 'keyword')) }, 'สำเร็จ');
});

export const report = asyncHandler(async (req: Request, res: Response) => {
  const page = await academicService.report(await listFilters(req), parsePaging(req.query));
  sendSuccess(res, { academicServiceList: page.items, total: page.total }, 'สำเร็จ');
});

export const show = asyncHandler(async (req: Request, res: Response) => {
  const { id } = parse(idParams, req.params);
  sendSuccess(res, { academic: await academicService.show(id) }, 'สำเร็จ');
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const body = parse(subResourceBodySchema, req.body) as Row;
  const id = await academicService.create(body, currentUserId(req));
  sendSuccess(res, { id }, 'บันทึกข้อมูลสำเร็จ', 201);
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const { id } = parse(idParams, req.params);
  const body = parse(subResourceBodySchema, req.body) as Row;
  await academicService.update(id, body);
  sendSuccess(res, { id }, 'บันทึกข้อมูลสำเร็จ');
});

export const destroy = asyncHandler(async (req: Request, res: Response) => {
  const { id } = parse(idParams, req.params);
  await academicService.remove(id);
  sendSuccess(res, null, 'ลบข้อมูลสำเร็จ');
});

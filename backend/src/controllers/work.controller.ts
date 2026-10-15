import { Request, Response } from 'express';
import { idParams } from '../schemas/common.schema';
import { subResourceBodySchema } from '../schemas/personnel.schema';
import { WorkService } from '../services/work.service';
import { Row } from '../types/database.types';
import { asyncHandler } from '../utils/asyncHandler';
import { parsePaging } from '../utils/paging';
import { queryIds, queryText, queryValues } from '../utils/query';
import { currentUserId } from '../utils/request';
import { sendSuccess } from '../utils/response';
import { parse } from '../utils/validation';

interface WorkKeys {
  listKey: string;
  itemKey: string;
  ownerParam: string;
}

export function workHandlers(service: WorkService, keys: WorkKeys) {
  const filtersOf = (req: Request) => ({
    keyword: queryText(req, 'keyword'),
    recordYears: queryValues(req, 'recordYear')
      .map(Number)
      .filter((y) => Number.isFinite(y) && y > 0),
    ownerIds: queryIds(req, keys.ownerParam),
    impactFactorIds: queryIds(req, 'dataTypeId'),
    articleTypeIds: queryIds(req, 'articleType'),
  });

  return {
    filtersOf,
    index: asyncHandler(async (req: Request, res: Response) => {
      const page = await service.list(filtersOf(req), parsePaging(req.query));
      sendSuccess(res, { [keys.listKey]: page.items, total: page.total }, 'สำเร็จ');
    }),
    show: asyncHandler(async (req: Request, res: Response) => {
      const { id } = parse(idParams, req.params);
      sendSuccess(res, { [keys.itemKey]: await service.show(id) }, 'สำเร็จ');
    }),
    create: asyncHandler(async (req: Request, res: Response) => {
      const body = parse(subResourceBodySchema, req.body) as Row;
      const id = await service.create(body, currentUserId(req));
      sendSuccess(res, { id }, 'บันทึกข้อมูลสำเร็จ', 201);
    }),
    update: asyncHandler(async (req: Request, res: Response) => {
      const { id } = parse(idParams, req.params);
      const body = parse(subResourceBodySchema, req.body) as Row;
      await service.update(id, body);
      sendSuccess(res, { id }, 'บันทึกข้อมูลสำเร็จ');
    }),
    destroy: asyncHandler(async (req: Request, res: Response) => {
      const { id } = parse(idParams, req.params);
      await service.remove(id);
      sendSuccess(res, null, 'ลบข้อมูลสำเร็จ');
    }),
  };
}

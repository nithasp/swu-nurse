import { Request, Response } from 'express';
import { activityService } from '../services';
import { asyncHandler } from '../utils/asyncHandler';
import { parsePaging } from '../utils/paging';
import { queryDate, queryIds, queryText, queryValues } from '../utils/query';
import { sendSuccess } from '../utils/response';

export const index = asyncHandler(async (req: Request, res: Response) => {
  const page = await activityService.list(
    {
      keyword: queryText(req, 'keyword'),
      roleIds: queryIds(req, 'roleIds'),
      moduleCodes: queryValues(req, 'moduleIds'),
      from: queryDate(req, 'dateA'),
      to: queryDate(req, 'dateB'),
    },
    parsePaging(req.query),
  );
  sendSuccess(res, { historyList: page.items, total: page.total }, 'สำเร็จ');
});

export const roles = asyncHandler(async (_req: Request, res: Response) => {
  sendSuccess(res, { roles: await activityService.roleOptions() }, 'สำเร็จ');
});

export const modules = asyncHandler(async (_req: Request, res: Response) => {
  sendSuccess(res, { modules: activityService.moduleOptions() }, 'สำเร็จ');
});

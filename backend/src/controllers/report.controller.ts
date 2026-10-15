import { Request, Response } from 'express';
import { reportService } from '../services';
import { asyncHandler } from '../utils/asyncHandler';
import { parsePaging } from '../utils/paging';
import { queryDate, queryIds, queryText } from '../utils/query';
import { sendSuccess } from '../utils/response';
import { budgetWindow } from './dashboard.controller';

export const leaveFilters = (req: Request) => ({
  keyword: queryText(req, 'keyword'),
  agencyIds: queryIds(req, 'agencies'),
  leaveTypeIds: queryIds(req, 'leaveType'),
  dateStart: queryDate(req, 'dateStart'),
  dateEnd: queryDate(req, 'dateEnd'),
});

export const trainingInput = (req: Request) => ({
  agencyIds: queryIds(req, 'agencyId'),
  trainingTypeIds: queryIds(req, 'trainingTypeId'),
  window: budgetWindow(req, 'numberOfYears'),
});

export const leaves = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await reportService.leaves(leaveFilters(req), parsePaging(req.query)), 'สำเร็จ');
});

export const trainings = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await reportService.trainings(trainingInput(req), parsePaging(req.query)), 'สำเร็จ');
});

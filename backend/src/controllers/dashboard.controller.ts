import { Request, Response } from 'express';
import { dashboardService } from '../services';
import { resolveYearType, windowOf } from '../services/dashboard.service';
import { asyncHandler } from '../utils/asyncHandler';
import { queryIds, queryInt, queryText } from '../utils/query';
import { sendSuccess } from '../utils/response';

// yearType on the research screens: "1" = calendar year, "2" = education year
export const researchWindow = (req: Request) =>
  windowOf(
    resolveYearType(queryText(req, 'yearType'), '1'),
    queryText(req, 'year'),
    queryText(req, 'numberOfYear') ?? queryText(req, 'numberOfYears'),
  );

// yearType on the funding and academic screens: "1"/"budget" = budget year, "2"/"education" = education year
export const budgetWindow = (req: Request, countKey = 'numberOfYear') => {
  const text = queryText(req, 'yearType');
  const yearType = text === '2' || text === 'education' ? 'education' : 'budget';
  return windowOf(
    yearType,
    queryText(req, 'year'),
    queryText(req, countKey) ?? queryText(req, 'numberOfYears'),
  );
};

export const personnelAgency = asyncHandler(async (_req: Request, res: Response) => {
  sendSuccess(res, await dashboardService.personnelByAgency(), 'สำเร็จ');
});

export const personnelEducationLevel = asyncHandler(async (_req: Request, res: Response) => {
  sendSuccess(res, await dashboardService.personnelByEducationLevel(), 'สำเร็จ');
});

export const personnelAcademicPosition = asyncHandler(async (_req: Request, res: Response) => {
  sendSuccess(res, await dashboardService.personnelByAcademicPosition(), 'สำเร็จ');
});

export const researchPercent = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await dashboardService.researchPercent(researchWindow(req)), 'สำเร็จ');
});

export const researchYear = asyncHandler(async (req: Request, res: Response) => {
  const result = await dashboardService.researchByPerson(
    researchWindow(req),
    queryIds(req, 'leader'),
    queryInt(req, 'agency', 0) || null,
    queryIds(req, 'researches'),
  );
  sendSuccess(res, result, 'สำเร็จ');
});

export const researchAgency = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(
    res,
    await dashboardService.researchByAgency(researchWindow(req), queryIds(req, 'researches')),
    'สำเร็จ',
  );
});

export const researchFunding = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await dashboardService.researchFunding(budgetWindow(req)), 'สำเร็จ');
});

export const academicOwnerSummary = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(
    res,
    await dashboardService.academicByOwner(budgetWindow(req, 'yearPrevCount'), queryIds(req, 'ownerIds')),
    'สำเร็จ',
  );
});

export const academicBudgetSourceSummary = asyncHandler(async (req: Request, res: Response) => {
  const window = windowOf('budget', queryText(req, 'year'), queryText(req, 'yearPrevCount'));
  sendSuccess(res, await dashboardService.academicByBudgetSource(window, 'amount'), 'สำเร็จ');
});

export const academicBudgetSourceAmountSummary = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(
    res,
    await dashboardService.academicByBudgetSource(budgetWindow(req, 'yearPrevCount'), 'total'),
    'สำเร็จ',
  );
});

import { Router } from 'express';
import * as dashboard from '../controllers/dashboard.controller';
import { dashboardExport } from '../controllers/excel.controller';
import { requirePermission, verifyAuthToken } from '../middleware/auth';

const router = Router();

router.use(verifyAuthToken);

const personnel = requirePermission('DashboardPersonnel');
const research = requirePermission('DashboardResearch');
const academic = requirePermission('DashboardAdministrator');

router.get('/personnel/agency', personnel, dashboard.personnelAgency);
router.get('/personnel/agency/export', personnel, dashboardExport('personnelAgency'));
router.get('/personnel/educationLevel', personnel, dashboard.personnelEducationLevel);
router.get('/personnel/educationLevel/export', personnel, dashboardExport('personnelEducationLevel'));
router.get('/personnel/academicPosition', personnel, dashboard.personnelAcademicPosition);
router.get('/personnel/academicPosition/export', personnel, dashboardExport('personnelAcademicPosition'));

router.get('/researches/percent', research, dashboard.researchPercent);
router.get('/researches/percent/export', research, dashboardExport('researchPercent'));
router.get('/researches/year', research, dashboard.researchYear);
router.get('/researches/year/export', research, dashboardExport('researchYear'));
router.get('/researches/agency', research, dashboard.researchAgency);
router.get('/researches/agency/export', research, dashboardExport('researchAgency'));
router.get('/researches/funding', research, dashboard.researchFunding);
router.get('/researches/funding/export', research, dashboardExport('researchFunding'));

router.get('/academic/owner/summary', academic, dashboard.academicOwnerSummary);
router.get('/academic/owner/summary/export', academic, dashboardExport('academicOwner'));
router.get('/academic/budgetSource/summary', academic, dashboard.academicBudgetSourceSummary);
router.get('/academic/budgetSource/summary/export', academic, dashboardExport('academicBudgetSource'));
router.get('/academic/budgetSource/amountSummary', academic, dashboard.academicBudgetSourceAmountSummary);
router.get(
  '/academic/budgetSource/amountSummary/export',
  academic,
  dashboardExport('academicBudgetSourceAmount'),
);

export default router;

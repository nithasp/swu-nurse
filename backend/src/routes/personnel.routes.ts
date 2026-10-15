import { Router } from 'express';
import * as excel from '../controllers/excel.controller';
import * as personnel from '../controllers/personnel.controller';
import * as report from '../controllers/report.controller';
import { rejectDemoWrites, requirePermission, verifyAuthToken } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

router.use(verifyAuthToken, rejectDemoWrites);

const canManage = requirePermission('PersonnelOverview');
const canReport = requirePermission('ReportPersonnel');

// Lookups used by other screens (dashboards, academic forms): any signed-in user.
router.get('/list', personnel.index);
router.get('/short', personnel.short);

router.get('/leave/report/list', canReport, report.leaves);
router.get('/leave/report/export', canReport, excel.leaveReportExport);
router.get('/training/report/list', canReport, report.trainings);
router.get('/training/report/export', canReport, excel.trainingReportExport);

router.get('/template', canManage, excel.personnelTemplate);
router.get('/export', canManage, excel.personnelExport);
router.post('/import', canManage, excel.personnelImport);
router.post('/add', canManage, personnel.create);

router.get('/:id', canManage, personnel.show);
router.post('/:id', canManage, personnel.update);
router.delete('/:id', canManage, personnel.destroy);
router.post('/:id/changePassword', canManage, personnel.changePassword);

router.get('/:id/history', canManage, personnel.history);
router.post('/:id/history', canManage, personnel.updateHistory);

router.get('/:id/emergency/list', canManage, personnel.emergencyList);
router.post('/:id/emergency', canManage, personnel.emergencySave);
router.delete('/:id/emergency/:emergencyId', canManage, personnel.emergencyDestroy);

router.get('/:id/cv', canManage, personnel.cv);
router.post('/:id/cv', canManage, upload.single('file'), personnel.uploadCv);
router.delete('/:id/cv', canManage, personnel.deleteCv);

const subRoutes: [string, keyof typeof personnel.subHandlers][] = [
  ['address', 'address'],
  ['currency', 'currency'],
  ['education', 'education'],
  ['educationAdditional', 'educationAdditional'],
  ['educationAdditionalProgress', 'educationAdditionalProgress'],
  ['contract', 'contract'],
  ['leave', 'leave'],
  ['training', 'training'],
];

for (const [segment, key] of subRoutes) {
  const handlers = personnel.subHandlers[key];
  router.get(`/:id/${segment}/list`, canManage, handlers.list);
  router.get(`/:id/${segment}/:subId`, canManage, handlers.show);
  router.post(`/:id/${segment}`, canManage, handlers.create);
  router.post(`/:id/${segment}/:subId`, canManage, handlers.update);
  router.delete(`/:id/${segment}/:subId`, canManage, handlers.destroy);
}

export default router;

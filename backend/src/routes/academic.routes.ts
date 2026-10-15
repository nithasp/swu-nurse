import { Router } from 'express';
import * as academic from '../controllers/academic.controller';
import * as excel from '../controllers/excel.controller';
import { rejectDemoWrites, requirePermission, verifyAuthToken } from '../middleware/auth';

const router = Router();

router.use(verifyAuthToken, rejectDemoWrites);

const canManage = requirePermission('AdministrationOverview');
const canReport = requirePermission('ReportAdministration');

router.get('/list', canManage, academic.index);
router.get('/owner', canManage, academic.owners);
router.get('/report/list', canReport, academic.report);
router.get('/template', canManage, excel.academicTemplate);
router.get('/export', canManage, excel.academicExport);
router.post('/import', canManage, excel.academicImport);
router.post('/', canManage, academic.create);
router.get('/:id', canManage, academic.show);
router.post('/:id', canManage, academic.update);
router.delete('/:id', canManage, academic.destroy);

export default router;

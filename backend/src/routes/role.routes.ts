import { Router } from 'express';
import * as roles from '../controllers/role.controller';
import { rejectDemoWrites, requirePermission, verifyAuthToken } from '../middleware/auth';

const router = Router();

router.use(verifyAuthToken, rejectDemoWrites);

// Listing roles is also needed by the personnel form, so it opens to both menus.
const canRead = requirePermission('PersonnelRoleManagement', 'PersonnelOverview');
const canManage = requirePermission('PersonnelRoleManagement');

router.get('/', canRead, roles.index);
router.get('/permission', canRead, roles.permissions);
router.get('/:id', canRead, roles.show);
router.post('/', canManage, roles.create);
router.post('/:id', canManage, roles.update);
router.delete('/:id', canManage, roles.destroy);

export default router;

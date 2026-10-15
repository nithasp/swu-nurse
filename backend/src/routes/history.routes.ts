import { Router } from 'express';
import * as history from '../controllers/history.controller';
import { requirePermission, verifyAuthToken } from '../middleware/auth';

const router = Router();

router.use(verifyAuthToken, requirePermission('History'));

router.get('/list', history.index);
router.get('/role', history.roles);
router.get('/module', history.modules);

export default router;

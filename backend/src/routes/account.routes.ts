import { Router } from 'express';
import * as auth from '../controllers/auth.controller';
import { verifyAuthToken } from '../middleware/auth';

const router = Router();

router.use(verifyAuthToken);

router.get('/profile', auth.profile);
router.get('/role', auth.roles);
router.put('/role', auth.selectRole);
router.post('/setFirstTime', auth.setFirstTimePassword);
router.get('/permission', auth.permission);

export default router;

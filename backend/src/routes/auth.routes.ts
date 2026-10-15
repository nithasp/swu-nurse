import { Router } from 'express';
import * as auth from '../controllers/auth.controller';
import { verifyAuthToken } from '../middleware/auth';
import { authLimiter } from '../middleware/rateLimit';

const router = Router();

router.post('/login', authLimiter, auth.login);
router.post('/demo', authLimiter, auth.demo);
router.post('/register', authLimiter, auth.register);
router.put('/logout', verifyAuthToken, auth.logout);
router.post('/logout', verifyAuthToken, auth.logout);

export default router;

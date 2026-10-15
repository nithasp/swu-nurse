import { Router } from 'express';
import * as files from '../controllers/file.controller';
import { rejectDemoWrites, verifyAuthToken } from '../middleware/auth';
import { upload } from '../middleware/upload';

const router = Router();

router.post('/', verifyAuthToken, rejectDemoWrites, upload.single('file'), files.upload);

export default router;

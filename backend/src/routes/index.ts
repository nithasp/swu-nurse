import { Router } from 'express';
import academicRoutes from './academic.routes';
import accountRoutes from './account.routes';
import authRoutes from './auth.routes';
import dashboardRoutes from './dashboard.routes';
import fileRoutes from './file.routes';
import historyRoutes from './history.routes';
import { lookupRouter, managementRouter } from './master.routes';
import personnelRoutes from './personnel.routes';
import roleRoutes from './role.routes';
import { articleRouter, researchRouter, textbookRouter } from './work.routes';

const api = Router();

api.use('/auth', authRoutes);
api.use('/account', accountRoutes);
api.use('/role', roleRoutes);
api.use('/history', historyRoutes);
api.use('/master', lookupRouter);
api.use('/masterManagement', managementRouter);
api.use('/personnel', personnelRoutes);
api.use('/researches', researchRouter);
api.use('/article', articleRouter);
api.use('/textbook', textbookRouter);
api.use('/academic', academicRoutes);
api.use('/dashboard', dashboardRoutes);
api.use('/fileupload', fileRoutes);

export default api;

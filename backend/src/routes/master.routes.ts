import { Router } from 'express';
import * as master from '../controllers/master.controller';
import { rejectDemoWrites, requirePermission, verifyAuthToken } from '../middleware/auth';

// Read-only lookup lists for dropdowns: any signed-in user may read them.
export const lookupRouter = Router();
lookupRouter.use(verifyAuthToken);
lookupRouter.get('/:list', master.lookup);

// Master data management screen.
export const managementRouter = Router();
managementRouter.use(verifyAuthToken, rejectDemoWrites, requirePermission('Master'));
managementRouter.get('/:type', master.managedIndex);
managementRouter.get('/:type/:id', master.managedShow);
managementRouter.post('/:type', master.managedCreate);
managementRouter.post('/:type/:id', master.managedUpdate);
managementRouter.delete('/:type/:id', master.managedDestroy);

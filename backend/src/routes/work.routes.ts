import { Router } from 'express';
import { articleExcel, researchExcel, textbookExcel } from '../controllers/excel.controller';
import { workHandlers } from '../controllers/work.controller';
import { rejectDemoWrites, requirePermission, verifyAuthToken } from '../middleware/auth';
import { articleService, researchService, textbookService } from '../services';

function workRouter(
  handlers: ReturnType<typeof workHandlers>,
  excel: typeof researchExcel,
  permission: string,
): Router {
  const router = Router();
  router.use(verifyAuthToken, rejectDemoWrites);
  const can = requirePermission(permission);
  router.get('/', can, handlers.index);
  router.get('/template', can, excel.template);
  router.get('/export', can, excel.export);
  router.post('/import', can, excel.import);
  router.get('/:id', can, handlers.show);
  router.post('/', can, handlers.create);
  router.post('/:id', can, handlers.update);
  router.delete('/:id', can, handlers.destroy);
  return router;
}

// Research lists feed the research dashboard too, so both permissions may read them.
export const researchRouter = workRouter(
  workHandlers(researchService, { listKey: 'researchs', itemKey: 'researches', ownerParam: 'leaderId' }),
  researchExcel,
  'ResearchOverview',
);

export const articleRouter = workRouter(
  workHandlers(articleService, { listKey: 'article', itemKey: 'article', ownerParam: 'authorId' }),
  articleExcel,
  'ResearchArticle',
);

export const textbookRouter = workRouter(
  workHandlers(textbookService, { listKey: 'textbook', itemKey: 'textbook', ownerParam: 'textbookOwner' }),
  textbookExcel,
  'ResearchDocument',
);

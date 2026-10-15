import { NextFunction, Request, Response } from 'express';
import { PERMISSION_NAMES } from '../constants/permissions';
import { activityService } from '../services';
import { ActivityAction } from '../types/activityLog.types';
import { requestSource } from '../utils/request';

interface ModuleRule {
  pattern: RegExp;
  module: string;
}

interface ActivityNote {
  action: ActivityAction;
  moduleCode: string;
  userId?: number | null;
  username?: string | null;
}

// Which sidebar menu a request belongs to, for the usage history page.
const MODULE_RULES: ModuleRule[] = [
  { pattern: /^\/dashboard\/personnel/, module: 'DashboardPersonnel' },
  { pattern: /^\/dashboard\/researches/, module: 'DashboardResearch' },
  { pattern: /^\/dashboard\/academic/, module: 'DashboardAdministrator' },
  { pattern: /^\/personnel\/leave\/report/, module: 'ReportPersonnel' },
  { pattern: /^\/personnel\/training\/report/, module: 'ReportPersonnel' },
  { pattern: /^\/academic\/report/, module: 'ReportAdministration' },
  { pattern: /^\/personnel/, module: 'PersonnelOverview' },
  { pattern: /^\/role/, module: 'PersonnelRoleManagement' },
  { pattern: /^\/researches/, module: 'ResearchOverview' },
  { pattern: /^\/article/, module: 'ResearchArticle' },
  { pattern: /^\/textbook/, module: 'ResearchDocument' },
  { pattern: /^\/academic/, module: 'AdministrationOverview' },
  { pattern: /^\/masterManagement/, module: 'Master' },
  { pattern: /^\/history/, module: 'History' },
  { pattern: /^\/account/, module: 'Account' },
];

const METHOD_ACTIONS: Record<string, ActivityAction> = {
  GET: 'VIEW',
  POST: 'CREATE',
  PUT: 'UPDATE',
  PATCH: 'UPDATE',
  DELETE: 'DELETE',
};

function actionFor(req: Request): ActivityAction | null {
  if (/\/(export|template)$/.test(req.path)) return 'EXPORT';
  if (/\/import$/.test(req.path)) return 'IMPORT';
  if (req.path === '/fileupload' || /\/cv$/.test(req.path))
    return req.method === 'DELETE' ? 'DELETE' : 'UPLOAD';
  if (req.method === 'POST' && /\/\d+\/?$/.test(req.path)) return 'UPDATE';
  return METHOD_ACTIONS[req.method] ?? null;
}

export const noteActivity = (res: Response, note: ActivityNote): void => {
  res.locals.activity = note;
};

// Only reads that open a menu are logged as VIEW; dropdown sources (/master/*) and per-request
// lookups are skipped so the history stays readable.
const SKIPPED_READS = [
  /^\/master\//,
  /^\/account\//,
  /^\/role\/permission/,
  /^\/history\/(role|module)/,
  /\/list$/,
];
const LISTED_READS = [
  /\/list$/,
  /^\/role\/?$/,
  /^\/researches\/?$/,
  /^\/article\/?$/,
  /^\/textbook\/?$/,
  /^\/masterManagement\/[^/]+\/?$/,
  /^\/dashboard\//,
];

export const recordActivity = (req: Request, res: Response, next: NextFunction): void => {
  res.on('finish', () => {
    const noted = res.locals.activity as ActivityNote | undefined;
    const user = req.user;
    if (!noted && !user) return;

    const rule = MODULE_RULES.find((r) => r.pattern.test(req.path));
    const action = noted?.action ?? actionFor(req);
    if (!action) return;
    if (!noted) {
      if (res.statusCode >= 400) return;
      if (action === 'VIEW') {
        const listed = LISTED_READS.some((p) => p.test(req.path));
        const skipped = SKIPPED_READS.filter((p) => p.source !== '\\/list$').some((p) => p.test(req.path));
        if (!rule || !listed || skipped) return;
      }
    }

    const moduleCode = noted?.moduleCode ?? rule?.module ?? null;
    activityService.record({
      userId: noted?.userId ?? user?.userId ?? null,
      username: noted?.username ?? null,
      moduleCode,
      moduleName: moduleCode ? (PERMISSION_NAMES[moduleCode] ?? moduleCode) : null,
      action,
      method: req.method,
      path: req.originalUrl.split('?')[0] ?? req.path,
      statusCode: res.statusCode,
      ...requestSource(req),
    });
  });
  next();
};

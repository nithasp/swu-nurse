import { Request, Response } from 'express';
import { idParams } from '../schemas/common.schema';
import {
  changePasswordSchema,
  emergencySchema,
  historyUpdateSchema,
  personnelCreateSchema,
  personnelUpdateSchema,
  subResourceBodySchema,
} from '../schemas/personnel.schema';
import { fileService, personnelService, personnelSubServices } from '../services';
import { SubResourceService } from '../services/personnelSub.service';
import { Row } from '../types/database.types';
import { FileChange } from '../types/file.types';
import { asyncHandler } from '../utils/asyncHandler';
import { AppError } from '../utils/errors';
import { parsePaging } from '../utils/paging';
import { queryDate, queryIds, queryInt, queryText } from '../utils/query';
import { currentUserId } from '../utils/request';
import { sendSuccess } from '../utils/response';
import { parse } from '../utils/validation';

const personnelId = (req: Request): number => parse(idParams, { id: req.params.id }).id;
const subId = (req: Request): number => parse(idParams, { id: req.params.subId }).id;

export const index = asyncHandler(async (req: Request, res: Response) => {
  const page = await personnelService.list(
    {
      keyword: queryText(req, 'keyword'),
      agencyIds: queryIds(req, 'agencyIds'),
      personnelStatusIds: queryIds(req, 'personnelStatusIds'),
      dateStartedAtSwuA: queryDate(req, 'dateStartedAtSwuA'),
      dateStartedAtSwuB: queryDate(req, 'dateStartedAtSwuB'),
    },
    parsePaging(req.query),
  );
  sendSuccess(res, { personnels: page.items, total: page.total }, 'สำเร็จ');
});

export const short = asyncHandler(async (req: Request, res: Response) => {
  const page = await personnelService.short(queryText(req, 'keyword'), parsePaging(req.query));
  sendSuccess(res, { personnels: page.items, total: page.total }, 'สำเร็จ');
});

export const show = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await personnelService.detail(personnelId(req)), 'สำเร็จ');
});

export const create = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(personnelCreateSchema, req.body);
  const id = await personnelService.create(input);
  sendSuccess(res, { id }, 'บันทึกข้อมูลสำเร็จ', 201);
});

export const update = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(personnelUpdateSchema, req.body);
  await personnelService.update(personnelId(req), input);
  sendSuccess(res, null, 'บันทึกข้อมูลสำเร็จ');
});

export const destroy = asyncHandler(async (req: Request, res: Response) => {
  await personnelService.remove(personnelId(req), currentUserId(req));
  sendSuccess(res, null, 'ลบข้อมูลสำเร็จ');
});

export const changePassword = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(changePasswordSchema, req.body);
  await personnelService.changePassword(personnelId(req), input.password);
  sendSuccess(res, null, 'เปลี่ยนรหัสผ่านสำเร็จ');
});

export const history = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await personnelService.history(personnelId(req)), 'สำเร็จ');
});

export const updateHistory = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(historyUpdateSchema, req.body);
  await personnelService.updateHistory(personnelId(req), input);
  sendSuccess(res, null, 'บันทึกข้อมูลสำเร็จ');
});

export const emergencyList = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(
    res,
    { emergencyContacts: await personnelService.emergencyContacts(personnelId(req)) },
    'สำเร็จ',
  );
});

export const emergencySave = asyncHandler(async (req: Request, res: Response) => {
  const input = parse(emergencySchema, req.body);
  const contacts = input.emergencyContacts ?? (input.emergencyContact ? [input.emergencyContact] : []);
  const saved = await personnelService.saveEmergencyContacts(personnelId(req), contacts as Row[]);
  sendSuccess(res, { emergencyContacts: saved }, 'บันทึกข้อมูลสำเร็จ');
});

export const emergencyDestroy = asyncHandler(async (req: Request, res: Response) => {
  const contactId = parse(idParams, { id: req.params.emergencyId }).id;
  await personnelService.deleteEmergencyContact(personnelId(req), contactId);
  sendSuccess(res, null, 'ลบข้อมูลสำเร็จ');
});

export const cv = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, await personnelService.cv(personnelId(req)), 'สำเร็จ');
});

export const uploadCv = asyncHandler(async (req: Request, res: Response) => {
  if (!req.file) throw new AppError('กรุณาเลือกไฟล์', 400, 'invalid_request');
  const id = personnelId(req);
  const stored = await fileService.upload({
    buffer: req.file.buffer,
    originalName: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
    uploadedBy: currentUserId(req),
    folder: 'cv',
  });
  await personnelService.setCv(id, stored.id);
  sendSuccess(
    res,
    { fileId: stored.id, filename: stored.filename, url: stored.publicUrl },
    'อัปโหลดไฟล์ CV สำเร็จ',
  );
});

export const deleteCv = asyncHandler(async (req: Request, res: Response) => {
  await personnelService.deleteCv(personnelId(req));
  sendSuccess(res, null, 'ลบไฟล์ CV สำเร็จ');
});

const fileChangesOf = (body: Row): FileChange[] | undefined => {
  const merged: Row[] = [
    ...(Array.isArray(body.files) ? (body.files as Row[]) : []),
    ...(Array.isArray(body.filesDelete)
      ? (body.filesDelete as Row[]).map((f): Row => ({ ...f, delete: true }))
      : []),
  ];
  return merged
    .map((f) => ({ fileId: Number(f.fileId ?? f.id) || 0, add: f.add === true, delete: f.delete === true }))
    .filter((f) => f.fileId > 0);
};

// The eight personnel sub-lists share one handler set; each is bound to its service below.
export function subResourceHandlers(
  service: SubResourceService,
  extraListFilter?: (req: Request) => { sql: string; params: unknown[] } | undefined,
) {
  return {
    list: asyncHandler(async (req: Request, res: Response) => {
      const page = await service.list(personnelId(req), parsePaging(req.query), extraListFilter?.(req));
      sendSuccess(res, { [service.listKey]: page.items, total: page.total }, 'สำเร็จ');
    }),
    show: asyncHandler(async (req: Request, res: Response) => {
      sendSuccess(res, await service.show(personnelId(req), subId(req)), 'สำเร็จ');
    }),
    create: asyncHandler(async (req: Request, res: Response) => {
      const body = parse(subResourceBodySchema, req.body) as Row;
      const created = await service.create(personnelId(req), body, fileChangesOf(body));
      sendSuccess(res, created, 'บันทึกข้อมูลสำเร็จ', 201);
    }),
    update: asyncHandler(async (req: Request, res: Response) => {
      const body = parse(subResourceBodySchema, req.body) as Row;
      const updated = await service.update(personnelId(req), subId(req), body, fileChangesOf(body));
      sendSuccess(res, updated, 'บันทึกข้อมูลสำเร็จ');
    }),
    destroy: asyncHandler(async (req: Request, res: Response) => {
      await service.remove(personnelId(req), subId(req));
      sendSuccess(res, null, 'ลบข้อมูลสำเร็จ');
    }),
  };
}

export const subHandlers = {
  address: subResourceHandlers(personnelSubServices.address),
  currency: subResourceHandlers(personnelSubServices.currency),
  education: subResourceHandlers(personnelSubServices.education),
  educationAdditional: subResourceHandlers(personnelSubServices.educationAdditional),
  educationAdditionalProgress: subResourceHandlers(
    personnelSubServices.educationAdditionalProgress,
    (req) => {
      const parentId = queryInt(req, 'educationAdditionalId', 0);
      return parentId ? { sql: 'education_additional_id = $2', params: [parentId] } : undefined;
    },
  ),
  contract: subResourceHandlers(personnelSubServices.contract),
  leave: subResourceHandlers(personnelSubServices.leave),
  training: subResourceHandlers(personnelSubServices.training),
};

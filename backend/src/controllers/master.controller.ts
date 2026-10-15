import { Request, Response } from 'express';
import { LOOKUP_LISTS, MANAGED_BY_PATH, TRAINING_PAYMENT_TYPES } from '../constants/masterTypes';
import { idParams } from '../schemas/common.schema';
import { masterInputSchema } from '../schemas/master.schema';
import {
  academicService,
  articleService,
  masterService,
  personnelService,
  researchService,
  textbookService,
} from '../services';
import { toOption } from '../services/master.service';
import { MasterItem } from '../types/master.types';
import { asyncHandler } from '../utils/asyncHandler';
import { currentYearBE } from '../utils/dates';
import { AppError, notFound } from '../utils/errors';
import { parsePaging } from '../utils/paging';
import { queryIds, queryInt, queryText } from '../utils/query';
import { sendSuccess } from '../utils/response';
import { parse } from '../utils/validation';

const yearOptions = (years: number[]) =>
  years.map((year) => ({ id: String(year), name: String(year), nameTh: String(year) }));

// Lookup lists for dropdowns (/master/:list). Most come straight from master_data; a few are
// derived from the data that exists (owners of works, years that have records).
export const lookup = asyncHandler(async (req: Request, res: Response) => {
  const list = String(req.params.list ?? '');
  switch (list) {
    case 'recordYear': {
      const years = new Set<number>();
      for (const svc of [researchService, articleService, textbookService]) {
        for (const option of await svc.years()) years.add(Number(option.id));
      }
      const current = currentYearBE();
      for (let i = 0; i < 6; i += 1) years.add(current - i);
      sendSuccess(res, { recordYearList: yearOptions([...years].sort((a, b) => b - a)) }, 'สำเร็จ');
      return;
    }
    case 'articleYear':
      sendSuccess(res, { recordYearList: await articleService.years() }, 'สำเร็จ');
      return;
    case 'textbookYear':
      sendSuccess(res, { recordYearList: await textbookService.years() }, 'สำเร็จ');
      return;
    case 'leader':
      sendSuccess(res, { leaderList: await researchService.owners() }, 'สำเร็จ');
      return;
    case 'articleOwner':
      sendSuccess(res, { ownerList: await articleService.owners() }, 'สำเร็จ');
      return;
    case 'textbookOwner':
      sendSuccess(res, { ownerList: await textbookService.owners() }, 'สำเร็จ');
      return;
    case 'trainingPaymentType':
      sendSuccess(res, { trainingPaymentTypeList: TRAINING_PAYMENT_TYPES }, 'สำเร็จ');
      return;
    case 'members': {
      const remove = new Set(queryIds(req, 'remove'));
      const page = await personnelService.short(queryText(req, 'keyword'), { offset: 0, max: null });
      sendSuccess(
        res,
        {
          memberList: page.items
            .filter((p) => !remove.has(p.id as number))
            .map((p) => ({ id: p.id, name: p.name })),
        },
        'สำเร็จ',
      );
      return;
    }
    default:
      break;
  }

  const def = LOOKUP_LISTS[list];
  if (!def) throw notFound(`รายการ ${list}`);
  const provinceId = queryInt(req, 'provinceId', 0);
  const districtId = queryInt(req, 'districtId', 0);
  const parent = queryText(req, 'parent');
  const options = await masterService.options(def.type, {
    parentId:
      def.type === 'district'
        ? provinceId || undefined
        : def.type === 'subdistrict'
          ? districtId || undefined
          : undefined,
    parentCode: parent,
  });
  sendSuccess(res, { [def.key]: options }, 'สำเร็จ');
});

const defFor = (req: Request) => {
  const def = MANAGED_BY_PATH[String(req.params.type ?? '')];
  if (!def) throw notFound(`ข้อมูลพื้นฐาน ${String(req.params.type)}`);
  return def;
};

const toManaged = (item: MasterItem) => ({
  id: item.id,
  nameTh: item.nameTh,
  nameEn: item.nameEn ?? '',
  name: item.nameTh,
  amount: item.amount,
  parent: item.parentCode ?? '',
  code: item.code,
  dateCreated: item.dateCreated,
  dateUpdated: item.dateUpdated,
});

export const managedIndex = asyncHandler(async (req: Request, res: Response) => {
  const def = defFor(req);
  const page = await masterService.list(def, { keyword: queryText(req, 'keyword') }, parsePaging(req.query));
  sendSuccess(res, { [def.listKey]: page.items.map(toManaged), total: page.total }, 'สำเร็จ');
});

export const managedShow = asyncHandler(async (req: Request, res: Response) => {
  const def = defFor(req);
  const { id } = parse(idParams, req.params);
  sendSuccess(res, { [def.itemKey]: toManaged(await masterService.show(def, id)) }, 'สำเร็จ');
});

function inputFor(def: ReturnType<typeof defFor>, body: unknown) {
  const input = parse(masterInputSchema, body);
  if (def.fields.includes('parent') && !input.parent) {
    throw new AppError('ข้อมูลไม่ถูกต้อง: parent จำเป็นต้องเลือก', 400, 'invalid_request');
  }
  return {
    nameTh: input.nameTh,
    nameEn: def.fields.includes('nameEn') ? (input.nameEn ?? '') : undefined,
    amount: def.fields.includes('amount') ? (input.amount ?? 0) : undefined,
    parentCode: def.fields.includes('parent') ? input.parent : undefined,
  };
}

export const managedCreate = asyncHandler(async (req: Request, res: Response) => {
  const def = defFor(req);
  const created = await masterService.create(def, inputFor(def, req.body));
  sendSuccess(res, { [def.itemKey]: toManaged(created) }, 'บันทึกข้อมูลสำเร็จ', 201);
});

export const managedUpdate = asyncHandler(async (req: Request, res: Response) => {
  const def = defFor(req);
  const { id } = parse(idParams, req.params);
  const updated = await masterService.update(def, id, inputFor(def, req.body));
  sendSuccess(res, { [def.itemKey]: toManaged(updated) }, 'บันทึกข้อมูลสำเร็จ');
});

export const managedDestroy = asyncHandler(async (req: Request, res: Response) => {
  const def = defFor(req);
  const { id } = parse(idParams, req.params);
  await masterService.remove(def, id);
  sendSuccess(res, null, 'ลบข้อมูลสำเร็จ');
});

export const masterOption = toOption;
export const academicYearsFromIds = (ids: number[]) => academicService.yearsFromMasterIds(ids);

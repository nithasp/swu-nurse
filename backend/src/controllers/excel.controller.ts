import { Request, Response } from 'express';
import {
  ACADEMIC_EXPORT,
  ACADEMIC_TEMPLATE,
  ARTICLE_TEMPLATE,
  PERSONNEL_EXPORT,
  PERSONNEL_TEMPLATE,
  RESEARCH_TEMPLATE,
  TEXTBOOK_TEMPLATE,
  WORK_EXPORT,
} from '../constants/templates';
import { importBodySchema } from '../schemas/personnel.schema';
import {
  academicService,
  articleService,
  dashboardService,
  fileService,
  importService,
  personnelService,
  reportService,
  researchService,
  textbookService,
} from '../services';
import { windowOf } from '../services/dashboard.service';
import { buildWorkbook, parseWorkbook, SheetColumn } from '../services/excel.service';
import { WorkService } from '../services/work.service';
import { Row } from '../types/database.types';
import { asyncHandler } from '../utils/asyncHandler';
import { thaiDate } from '../utils/dates';
import { AppError } from '../utils/errors';
import { queryDate, queryIds, queryText } from '../utils/query';
import { currentUserId } from '../utils/request';
import { sendSuccess } from '../utils/response';
import { parse } from '../utils/validation';
import { listFilters as academicFilters } from './academic.controller';
import { budgetWindow, researchWindow } from './dashboard.controller';
import { workHandlers } from './work.controller';
import { leaveFilters, trainingInput } from './report.controller';

const XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

async function sendXlsx(
  res: Response,
  filename: string,
  sheet: string,
  columns: SheetColumn[],
  rows: Row[],
): Promise<void> {
  const buffer = await buildWorkbook(sheet, columns, rows);
  res.setHeader('Content-Type', XLSX_TYPE);
  res.setHeader(
    'Content-Disposition',
    `attachment; filename="export.xlsx"; filename*=UTF-8''${encodeURIComponent(filename)}.xlsx`,
  );
  res.send(buffer);
}

async function importRows(req: Request): Promise<Row[]> {
  const { fileId } = parse(importBodySchema, req.body);
  const { file, buffer } = await fileService.contents(fileId);
  if (!/\.xlsx$/i.test(file.filename) && file.mimeType !== XLSX_TYPE) {
    throw new AppError('รองรับเฉพาะไฟล์ .xlsx', 400, 'invalid_request');
  }
  return parseWorkbook(buffer);
}

const numbered = (rows: Row[]): Row[] => rows.map((row, i) => ({ ...row, order: i + 1 }));

export const personnelTemplate = asyncHandler(async (_req: Request, res: Response) => {
  await sendXlsx(res, 'รายงานบุคลากร-template', 'บุคลากร', PERSONNEL_TEMPLATE, [
    {
      username: 'somchai.s@swu.ac.th',
      password: 'Swu@12345678',
      prefix: 'นาย',
      firstname: 'สมชาย',
      lastname: 'ศรีสุข',
      firstnameEn: 'Somchai',
      lastnameEn: 'Srisuk',
      gender: 'ชาย',
      citizenId: '1100100123456',
      personnelType: 'สายวิชาการ',
      personnelStatus: 'ปฏิบัติงาน',
      dateStartedAtSwu: '01/06/2560',
      agency: 'สาขาวิชาการพยาบาลผู้ใหญ่และผู้สูงอายุ',
      position: 'อาจารย์',
      academicPosition: 'อาจารย์',
    },
  ]);
});

export const personnelExport = asyncHandler(async (req: Request, res: Response) => {
  const page = await personnelService.list(
    {
      keyword: queryText(req, 'keyword'),
      agencyIds: queryIds(req, 'agencyIds'),
      personnelStatusIds: queryIds(req, 'personnelStatusIds'),
      dateStartedAtSwuA: queryDate(req, 'dateStartedAtSwuA'),
      dateStartedAtSwuB: queryDate(req, 'dateStartedAtSwuB'),
    },
    { offset: 0, max: null },
  );
  const rows = numbered(
    page.items.map((p) => ({ ...p, dateStartedAtSwu: thaiDate(p.dateStartedAtSwu as Date | null) })),
  );
  await sendXlsx(res, 'รายงานบุคลากร', 'บุคลากร', PERSONNEL_EXPORT, rows);
});

export const personnelImport = asyncHandler(async (req: Request, res: Response) => {
  const result = await importService.personnel(await importRows(req));
  sendSuccess(res, result, `นำเข้าข้อมูลสำเร็จ ${result.imported} รายการ`);
});

const WORK_TEMPLATES: Record<
  string,
  { columns: SheetColumn[]; sample: Row; title: string; ownerParam: string }
> = {
  research: {
    title: 'งานวิจัย',
    ownerParam: 'leaderId',
    columns: RESEARCH_TEMPLATE,
    sample: {
      name: 'ผลของโปรแกรมการจัดการตนเองต่อระดับน้ำตาลในเลือดของผู้ป่วยเบาหวานชนิดที่ 2',
      datePublish: '15/03/2567',
      ownerEmail: 'somchai.s@swu.ac.th',
      ownerName: '',
      members: 'ดร.สุภาพร ทองดี; นางสาวกนกวรรณ แก้วมณี',
      contractNumber: 'RS-2567-001',
      funding: 'ทุนวิจัยเงินรายได้คณะพยาบาลศาสตร์',
      budgetAmount: 150000,
      impactFactor: 'TCI กลุ่ม 1',
      publisher: 'วารสารพยาบาลศาสตร์ มศว',
    },
  },
  article: {
    title: 'บทความวิจัย-วิชาการ',
    ownerParam: 'authorId',
    columns: ARTICLE_TEMPLATE,
    sample: {
      name: 'การพยาบาลผู้ป่วยโรคหลอดเลือดสมองระยะเฉียบพลัน: บทบาทพยาบาลในหน่วยโรคหลอดเลือดสมอง',
      articleType: 'บทความวิชาการ',
      datePublish: '20/08/2567',
      ownerEmail: 'somchai.s@swu.ac.th',
      ownerName: '',
      members: 'ผศ.ดร.พรทิพย์ บุญมี',
      impactFactor: 'TCI กลุ่ม 2',
      publisher: 'วารสารการพยาบาลและสุขภาพ',
    },
  },
  textbook: {
    title: 'หนังสือ-ตำรา',
    ownerParam: 'textbookOwner',
    columns: TEXTBOOK_TEMPLATE,
    sample: {
      name: 'การพยาบาลผู้สูงอายุ: แนวคิดและการปฏิบัติ',
      datePublish: '10/01/2567',
      ownerEmail: 'somchai.s@swu.ac.th',
      ownerName: '',
      members: 'รศ.ดร.วิไลวรรณ สุวรรณ',
      impactFactor: 'ตำราระดับชาติ',
      publisher: 'สำนักพิมพ์มหาวิทยาลัยศรีนครินทรวิโรฒ',
      funding: 'ทุนสนับสนุนการเขียนตำรา คณะพยาบาลศาสตร์',
    },
  },
};

export function workExcelHandlers(service: WorkService) {
  const def = WORK_TEMPLATES[service.type]!;
  const handlers = workHandlers(service, { listKey: 'items', itemKey: 'item', ownerParam: def.ownerParam });
  return {
    template: asyncHandler(async (_req: Request, res: Response) => {
      await sendXlsx(res, `${def.title}-template`, def.title, def.columns, [def.sample]);
    }),
    export: asyncHandler(async (req: Request, res: Response) => {
      const page = await service.list(handlers.filtersOf(req), { offset: 0, max: null });
      await sendXlsx(res, def.title, def.title, WORK_EXPORT, numbered(page.items));
    }),
    import: asyncHandler(async (req: Request, res: Response) => {
      const result = await importService.works(service, await importRows(req));
      sendSuccess(res, result, `นำเข้าข้อมูลสำเร็จ ${result.imported} รายการ`);
    }),
  };
}

export const researchExcel = workExcelHandlers(researchService);
export const articleExcel = workExcelHandlers(articleService);
export const textbookExcel = workExcelHandlers(textbookService);

export const academicTemplate = asyncHandler(async (_req: Request, res: Response) => {
  await sendXlsx(res, 'งานบริการวิชาการ-template', 'งานบริการวิชาการ', ACADEMIC_TEMPLATE, [
    {
      name: 'โครงการอบรมเชิงปฏิบัติการการพยาบาลผู้ป่วยวิกฤต รุ่นที่ 5',
      budgetSource: 'เงินรายได้',
      dateStart: '01/07/2567',
      dateEnd: '03/07/2567',
      ownerEmail: 'somchai.s@swu.ac.th',
      location: 'คณะพยาบาลศาสตร์ มหาวิทยาลัยศรีนครินทรวิโรฒ องครักษ์',
      receiveBudget: 120000,
      useBudget: 98500,
      participant: 60,
      revenue: 0,
      objective: 'พัฒนาสมรรถนะพยาบาลวิชาชีพในการดูแลผู้ป่วยวิกฤต',
      teachingIntegration: 'รายวิชาการพยาบาลผู้ใหญ่ 2',
      researchIntegration: 'โครงการวิจัยการดูแลผู้ป่วยวิกฤต',
    },
  ]);
});

export const academicExport = asyncHandler(async (req: Request, res: Response) => {
  const page = await academicService.list(await academicFilters(req), { offset: 0, max: null });
  const rows = numbered(
    page.items.map((a) => ({
      ...a,
      dateStart: thaiDate(a.dateStart as Date | null),
      dateEnd: thaiDate(a.dateEnd as Date | null),
    })),
  );
  await sendXlsx(res, 'งานบริการวิชาการ', 'งานบริการวิชาการ', ACADEMIC_EXPORT, rows);
});

export const academicImport = asyncHandler(async (req: Request, res: Response) => {
  const result = await importService.academic(await importRows(req), currentUserId(req));
  sendSuccess(res, result, `นำเข้าข้อมูลสำเร็จ ${result.imported} รายการ`);
});

export const leaveReportExport = asyncHandler(async (req: Request, res: Response) => {
  const report = await reportService.leaves(leaveFilters(req), { offset: 0, max: null });
  await sendXlsx(
    res,
    'รายงานการลา',
    'การลา',
    [
      { header: 'ลำดับ', key: 'order', width: 8 },
      { header: 'ชื่อ-นามสกุล (ไทย)', key: 'nameTh', width: 30 },
      { header: 'ชื่อ-นามสกุล (อังกฤษ)', key: 'nameEn', width: 30 },
      { header: 'วันที่เริ่มงาน', key: 'workStartDate', width: 14 },
      { header: 'วันที่ลา', key: 'start', width: 14 },
      { header: 'ถึงวันที่', key: 'end', width: 14 },
      { header: 'จำนวน', key: 'amount', width: 10 },
      { header: 'หน่วย', key: 'unit', width: 10 },
      { header: 'ประเภทการลา', key: 'leaveType', width: 20 },
      { header: 'หน่วยงาน', key: 'agency', width: 30 },
    ],
    numbered(
      report.userLeave.map((r) => ({
        ...r,
        workStartDate: thaiDate(r.workStartDate as Date | null),
        start: thaiDate(r.start as Date | null),
        end: thaiDate(r.end as Date | null),
      })),
    ),
  );
});

export const trainingReportExport = asyncHandler(async (req: Request, res: Response) => {
  const input = trainingInput(req);
  const report = await reportService.trainings(input, { offset: 0, max: null });
  const yearColumns = input.window.years.map((y) => ({ header: `พ.ศ. ${y}`, key: `y${y}`, width: 10 }));
  await sendXlsx(
    res,
    'รายงานการฝึกอบรม',
    'การฝึกอบรม',
    [
      { header: 'ลำดับ', key: 'order', width: 8 },
      { header: 'คำนำหน้า', key: 'prefix', width: 12 },
      { header: 'ชื่อ', key: 'firstName', width: 18 },
      { header: 'นามสกุล', key: 'lastName', width: 18 },
      { header: 'ตำแหน่ง', key: 'position', width: 18 },
      { header: 'ตำแหน่งทางวิชาการ', key: 'academicPosition', width: 20 },
      { header: 'วุฒิ', key: 'educationCert', width: 24 },
      { header: 'วันเริ่มปฏิบัติงาน', key: 'dateTrainingStart', width: 16 },
      ...yearColumns,
    ],
    numbered(
      report.userTrainingList.map((r) => ({
        ...r,
        dateTrainingStart: thaiDate(r.dateTrainingStart as Date | null),
        ...Object.fromEntries(r.trainingStatistics.map((s) => [`y${s.val}`, s.amount])),
      })),
    ),
  );
});

// Dashboard exports: the same numbers the chart shows, as a table.
const yearColumns = (years: string[]) => years.map((y) => ({ header: y, key: `y${y}`, width: 12 }));
const yearRow = (
  name: string,
  years: string[],
  values: (number | string)[],
  total?: number | string,
): Row => ({
  name,
  ...Object.fromEntries(years.map((y, i) => [`y${y}`, values[i] ?? 0])),
  total:
    total ?? values.slice(0, years.length).reduce<number>((s, v) => s + (typeof v === 'number' ? v : 0), 0),
});

export const dashboardExport = (kind: string) =>
  asyncHandler(async (req: Request, res: Response) => {
    const nameCol = { header: 'รายการ', key: 'name', width: 40 };
    const totalCol = { header: 'รวม', key: 'total', width: 12 };
    switch (kind) {
      case 'personnelAgency': {
        const d = await dashboardService.personnelByAgency();
        await sendXlsx(
          res,
          'จำนวนร้อยละบุคลากรที่หน่วยงานที่มีอยู่',
          'หน่วยงาน',
          [
            nameCol,
            { header: 'จำนวน', key: 'amount', width: 10 },
            { header: 'ตำแหน่งว่าง', key: 'free', width: 12 },
            { header: 'ร้อยละ', key: 'percent', width: 10 },
          ],
          d.label.map((name, i) => ({ name, amount: d.data[i], free: d.free[i], percent: d.percent[i] })),
        );
        return;
      }
      case 'personnelEducationLevel':
      case 'personnelAcademicPosition': {
        const d =
          kind === 'personnelEducationLevel'
            ? await dashboardService.personnelByEducationLevel()
            : await dashboardService.personnelByAcademicPosition();
        const rows = d.items.flatMap((item) =>
          item.label.map((name, i) => ({
            type: item.type,
            name,
            amount: item.data[i],
            percent: item.percent[i],
          })),
        );
        await sendXlsx(
          res,
          kind === 'personnelEducationLevel' ? 'ข้อมูลระดับวุฒิการศึกษา' : 'ข้อมูลตำแหน่งวิชาการ',
          'ข้อมูล',
          [
            { header: 'ประเภท', key: 'type', width: 36 },
            nameCol,
            { header: 'จำนวน', key: 'amount', width: 10 },
            { header: 'ร้อยละ', key: 'percent', width: 10 },
          ],
          rows,
        );
        return;
      }
      case 'researchPercent': {
        const d = await dashboardService.researchPercent(researchWindow(req));
        await sendXlsx(
          res,
          'จำนวนร้อยละของงานวิจัย',
          'งานวิจัย',
          [nameCol, ...yearColumns(d.years), totalCol],
          [
            yearRow('จำนวนบทความวิจัย', d.years, d.research, d.research.at(-1)),
            yearRow('จำนวนบทความวิจัย/วิชาการ', d.years, d.article, d.article.at(-1)),
            yearRow('จำนวนตำรา', d.years, d.textbook, d.textbook.at(-1)),
            yearRow('รวม', d.years, d.summary, d.summary.at(-1)),
            yearRow('ร้อยละ', d.years, d.percent, d.percent.at(-1)),
          ],
        );
        return;
      }
      case 'researchYear': {
        const d = await dashboardService.researchByPerson(
          researchWindow(req),
          queryIds(req, 'leader'),
          Number(queryText(req, 'agency')) || null,
          queryIds(req, 'researches'),
        );
        await sendXlsx(
          res,
          'เปรียบเทียบจำนวนงานวิจัยของอาจารย์แต่ละปี',
          'งานวิจัย',
          [nameCol, ...yearColumns(d.years), totalCol],
          [
            ...d.labels.map((label, i) => yearRow(label, d.years, d.data[i] ?? [])),
            yearRow('รวม', d.years, d.summary, d.summary.at(-1)),
          ],
        );
        return;
      }
      case 'researchAgency': {
        const d = await dashboardService.researchByAgency(researchWindow(req), queryIds(req, 'researches'));
        await sendXlsx(
          res,
          'เปรียบเทียบจำนวนงานวิจัยในแต่ละสาขาวิชา',
          'งานวิจัย',
          [nameCol, ...yearColumns(d.years), totalCol],
          [
            ...d.label.map((label, i) => yearRow(label, d.years, d.datas[i] ?? [])),
            yearRow('รวม', d.years, d.summary, d.summary.at(-1)),
          ],
        );
        return;
      }
      case 'researchFunding': {
        const d = await dashboardService.researchFunding(budgetWindow(req));
        await sendXlsx(
          res,
          'จำนวนทุนที่ได้รับการสนับสนุน',
          'ทุนวิจัย',
          [nameCol, ...yearColumns(d.year), totalCol],
          [
            yearRow('ทุนภายใน', d.year, d.internal, d.internal.at(-1)),
            yearRow('ทุนภายนอก', d.year, d.external, d.external.at(-1)),
            yearRow('รวม', d.year, d.summary, d.summary.at(-1)),
          ],
        );
        return;
      }
      case 'academicOwner': {
        const d = await dashboardService.academicByOwner(
          budgetWindow(req, 'yearPrevCount'),
          queryIds(req, 'ownerIds'),
        );
        await sendXlsx(
          res,
          'การเปรียบเทียบงานบริการวิชาการของอาจารย์แต่ละปี',
          'บริการวิชาการ',
          [nameCol, ...yearColumns(d.years), totalCol],
          [...d.items.map((item) => yearRow(item.label, d.years, item.data))],
        );
        return;
      }
      case 'academicBudgetSource':
      case 'academicBudgetSourceAmount': {
        const measure = kind === 'academicBudgetSource' ? 'amount' : 'total';
        const window = measure === 'amount' ? windowOfBudget(req) : budgetWindow(req, 'yearPrevCount');
        const d = await dashboardService.academicByBudgetSource(window, measure);
        await sendXlsx(
          res,
          measure === 'amount' ? 'การจัดสรรงบประมาณ' : 'โครงการที่ให้บริการวิชาการแต่ละปี',
          'บริการวิชาการ',
          [{ header: 'แหล่งที่มาของงบประมาณ', key: 'name', width: 30 }, ...yearColumns(d.years), totalCol],
          d.items.map((item) => yearRow(item.label, d.years, item.data)),
        );
        return;
      }
      default:
        throw new AppError('ไม่พบรายงานที่ต้องการ', 404, 'not_found');
    }
  });

function windowOfBudget(req: Request) {
  return windowOf('budget', queryText(req, 'year'), queryText(req, 'yearPrevCount'));
}

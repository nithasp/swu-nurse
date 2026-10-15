import { Row } from '../types/database.types';
import { MasterItem } from '../types/master.types';
import { AppError } from '../utils/errors';
import { numberOr, textOrNull } from '../utils/rows';
import { AcademicService } from './academic.service';
import { parseThaiDate } from './excel.service';
import { MasterService } from './master.service';
import { PersonnelService } from './personnel.service';
import { WorkService } from './work.service';

interface Deps {
  master: MasterService;
  personnel: PersonnelService;
  researches: WorkService;
  articles: WorkService;
  textbooks: WorkService;
  academic: AcademicService;
  findUserIdByEmail: (email: string) => Promise<number | null>;
}

export interface ImportResult {
  imported: number;
  skipped: number;
  errors: string[];
}

const DEFAULT_IMPORT_PASSWORD = 'Swu@12345678';

const pick = (row: Row, prefix: string): unknown => {
  const key = Object.keys(row).find((k) => k.startsWith(prefix));
  return key ? row[key] : undefined;
};

export function createImportService(deps: Deps) {
  async function masterId(type: string, name: unknown): Promise<number | null> {
    const text = textOrNull(name);
    if (!text) return null;
    const items: MasterItem[] = await deps.master.ofType(type);
    const found = items.find(
      (i) => i.nameTh.toLowerCase() === text.toLowerCase() || i.nameEn?.toLowerCase() === text.toLowerCase(),
    );
    return found?.id ?? null;
  }

  async function owner(row: Row): Promise<Row> {
    const email = textOrNull(pick(row, 'อีเมล'));
    const userId = email ? await deps.findUserIdByEmail(email) : null;
    const name = textOrNull(pick(row, 'ชื่อเจ้าของ') ?? pick(row, 'ชื่อผู้แต่ง'));
    const internal = await deps.master.byCode('personnelInExternal', 'internal');
    const external = await deps.master.byCode('personnelInExternal', 'external');
    return {
      userId: userId ?? 0,
      personnelType: userId ? internal?.id : external?.id,
      name: userId ? undefined : name,
    };
  }

  function members(row: Row): Row[] {
    const text = textOrNull(pick(row, 'ผู้ร่วม'));
    if (!text) return [];
    return text
      .split(/[;\n]/)
      .map((n) => n.trim())
      .filter(Boolean)
      .map((name) => ({ userId: 0, name }));
  }

  async function run(
    rows: Row[],
    handler: (row: Row, index: number) => Promise<void>,
  ): Promise<ImportResult> {
    const result: ImportResult = { imported: 0, skipped: 0, errors: [] };
    for (const [index, row] of rows.entries()) {
      try {
        await handler(row, index);
        result.imported += 1;
      } catch (err) {
        result.skipped += 1;
        const message = err instanceof Error ? err.message : String(err);
        if (result.errors.length < 20) result.errors.push(`แถว ${index + 2}: ${message}`);
      }
    }
    if (!rows.length) throw new AppError('ไฟล์ไม่มีข้อมูล', 400, 'invalid_request');
    return result;
  }

  return {
    personnel(rows: Row[]): Promise<ImportResult> {
      return run(rows, async (row) => {
        const username = textOrNull(pick(row, 'อีเมล'));
        const firstname = textOrNull(pick(row, 'ชื่อ (ไทย)'));
        const lastname = textOrNull(pick(row, 'นามสกุล (ไทย)'));
        if (!username || !firstname || !lastname) throw new Error('ต้องมีอีเมล ชื่อ และนามสกุล');
        const gender = textOrNull(pick(row, 'เพศ'));
        const defaultRole = await deps.master.byCode('personnelInExternal', 'internal');
        void defaultRole;
        const userId = await deps.personnel.create({
          username,
          password: textOrNull(pick(row, 'รหัสผ่าน')) ?? DEFAULT_IMPORT_PASSWORD,
          enabled: true,
          roles: [await deps.personnel.defaultRoleId()],
          info: {
            prefixId: await masterId('prefix', pick(row, 'คำนำหน้า')),
            firstname,
            lastname,
            firstnameEn: textOrNull(pick(row, 'ชื่อ (อังกฤษ)')),
            lastnameEn: textOrNull(pick(row, 'นามสกุล (อังกฤษ)')),
            gender: gender === 'ชาย' ? 'male' : gender === 'หญิง' ? 'female' : gender,
            citizenId: textOrNull(pick(row, 'เลขประจำตัว')),
            personnelTypeId: await masterId('personnelType', pick(row, 'ประเภทบุคลากร')),
            personnelStatusId: await masterId('personnelStatus', pick(row, 'สถานภาพ')),
            dateStartedAtSwu: parseThaiDate(pick(row, 'วันที่เริ่มงาน')),
            dateStarted: parseThaiDate(pick(row, 'วันที่เริ่มงาน')),
          },
        });
        const agencyId = await masterId('agency', pick(row, 'หน่วยงาน'));
        const positionId = await masterId('position', pick(row, 'ตำแหน่ง'));
        const academicPositionId = await masterId('academicPosition', pick(row, 'ตำแหน่งทางวิชาการ'));
        if (agencyId || positionId || academicPositionId) {
          await deps.personnel.addCurrency(userId, {
            agencyId,
            positionId,
            academicPositionId,
            placementDate: new Date(),
          });
        }
      });
    },

    works(service: WorkService, rows: Row[]): Promise<ImportResult> {
      const impactType = service.type === 'textbook' ? 'textbookImpactFactor' : 'impactFactor';
      return run(rows, async (row) => {
        const name = textOrNull(pick(row, 'ชื่อ'));
        if (!name) throw new Error('ต้องมีชื่อผลงาน');
        const body: Row = {
          name,
          datePublish: parseThaiDate(pick(row, 'วันที่เผยแพร่')),
          publisher: textOrNull(pick(row, 'สำนักพิมพ์')),
          impactFactorId: await masterId(impactType, pick(row, 'ระดับฐานข้อมูล')),
          members: members(row),
        };
        const person = await owner(row);
        if (service.type === 'research') {
          body.leader = person;
          body.contractNumber = textOrNull(pick(row, 'เลขที่สัญญา'));
          body.fundingId = await masterId('funding', pick(row, 'แหล่งทุน'));
          body.budgetAmount = numberOr(pick(row, 'งบประมาณ'), 0);
        } else {
          body.author = person;
          if (service.type === 'article')
            body.articleType = await masterId('articleType', pick(row, 'ประเภทบทความ'));
          if (service.type === 'textbook') body.funding = textOrNull(pick(row, 'แหล่งทุน'));
        }
        await service.create(body, null);
      });
    },

    academic(rows: Row[], userId: number | null): Promise<ImportResult> {
      return run(rows, async (row) => {
        const name = textOrNull(pick(row, 'ชื่อโครงการ'));
        if (!name) throw new Error('ต้องมีชื่อโครงการ');
        const sourceName = textOrNull(pick(row, 'แหล่งที่มา'));
        const budgetSourceId = await masterId('budgetSource', sourceName);
        if (!budgetSourceId) throw new Error(`ไม่พบแหล่งที่มาของงบประมาณ "${sourceName ?? ''}"`);
        const email = textOrNull(pick(row, 'อีเมล'));
        await deps.academic.create(
          {
            name,
            budgetSourceId,
            dateStart: parseThaiDate(pick(row, 'วันที่เริ่ม')),
            dateEnd: parseThaiDate(pick(row, 'วันที่สิ้นสุด')),
            ownerId: email ? await deps.findUserIdByEmail(email) : null,
            location: textOrNull(pick(row, 'สถานที่')),
            receiveBudget: numberOr(pick(row, 'งบประมาณที่ได้รับ'), 0),
            useBudget: numberOr(pick(row, 'งบประมาณที่ใช้'), 0),
            participant: numberOr(pick(row, 'จำนวนผู้เข้าร่วม'), 0),
            revenue: numberOr(pick(row, 'รายได้'), 0),
            objective: textOrNull(pick(row, 'วัตถุประสงค์')),
            teachingIntegration: textOrNull(pick(row, 'การบูรณาการการเรียน')),
            researchIntegration: textOrNull(pick(row, 'การบูรณาการงานวิจัย')),
          },
          userId,
        );
      });
    },
  };
}

export type ImportService = ReturnType<typeof createImportService>;

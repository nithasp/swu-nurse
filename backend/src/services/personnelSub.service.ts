import { TRAINING_PAYMENT_TYPES } from '../constants/masterTypes';
import { withTransaction } from '../database';
import { SubResourceRepository } from '../repositories/subResource.repository';
import { UserRepository } from '../repositories/user.repository';
import { Row } from '../types/database.types';
import { FileChange } from '../types/file.types';
import { MasterItem } from '../types/master.types';
import { Page, Paging } from '../types/pagination.types';
import { notFound } from '../utils/errors';
import { idOrNull, numberOr } from '../utils/rows';
import { FileService } from './file.service';
import { MasterService } from './master.service';

type Names = Map<number, MasterItem>;

export interface SubResourceConfig {
  repo: SubResourceRepository;
  label: string;
  entityType: string | null;
  listKey: string;
  decorate: (row: Row, names: Names) => Row;
}

interface Deps {
  users: UserRepository;
  master: MasterService;
  files: FileService;
}

const nameOf = (names: Names, id: unknown): string | null => {
  const key = idOrNull(id);
  return key ? (names.get(key)?.nameTh ?? null) : null;
};

export const composeAddress = (row: Row, names: Names): string => {
  const parts: string[] = [];
  const push = (label: string, value: unknown) => {
    const text = String(value ?? '').trim();
    if (text) parts.push(label ? `${label} ${text}` : text);
  };
  push('', row.houseNo);
  push('หมู่', row.moo);
  push('หมู่บ้าน', row.village);
  push('อาคาร', row.building);
  push('ชั้น', row.floor);
  push('ห้อง', row.room);
  push('ซอย', row.soi);
  push('ถนน', row.street);
  push('ต.', nameOf(names, row.subDistrictId));
  push('อ.', nameOf(names, row.districtId));
  push('จ.', nameOf(names, row.provinceId));
  push('', row.zipcode);
  return parts.join(' ');
};

export function createSubResourceService(config: SubResourceConfig, { users, master, files }: Deps) {
  async function decorateAll(rows: Row[]): Promise<Row[]> {
    const names = await master.names();
    return rows.map((row) => ({ ...row, ...config.decorate(row, names) }));
  }

  async function withFiles(row: Row): Promise<Row> {
    if (!config.entityType) return row;
    return { ...row, files: await files.refsFor(config.entityType, row.id as number) };
  }

  async function requireUser(userId: number): Promise<void> {
    if (!(await users.findById(userId))) throw notFound('บุคลากร');
  }

  return {
    listKey: config.listKey,

    async list(
      userId: number,
      paging: Paging,
      condition?: { sql: string; params: unknown[] },
    ): Promise<Page<Row>> {
      await requireUser(userId);
      const page = condition
        ? await config.repo.listWhere(
            `user_id = $1 AND ${condition.sql}`,
            [userId, ...condition.params],
            paging,
          )
        : await config.repo.listByOwner(userId, paging);
      return { items: await decorateAll(page.items), total: page.total };
    },

    async show(userId: number, id: number): Promise<Row> {
      const row = await config.repo.findOne(userId, id);
      if (!row) throw notFound(config.label);
      const [decorated] = await decorateAll([row]);
      return withFiles(decorated!);
    },

    async create(userId: number, data: Row, fileChanges?: FileChange[]): Promise<Row> {
      await requireUser(userId);
      const created = await withTransaction(async (tx) => {
        const row = await config.repo.create(userId, data, tx);
        if (config.entityType) await files.applyChanges(config.entityType, row.id as number, fileChanges, tx);
        return row;
      });
      return this.show(userId, created.id as number);
    },

    async update(userId: number, id: number, data: Row, fileChanges?: FileChange[]): Promise<Row> {
      const updated = await withTransaction(async (tx) => {
        const row = await config.repo.update(userId, id, data, tx);
        if (!row) return null;
        if (config.entityType) await files.applyChanges(config.entityType, id, fileChanges, tx);
        return row;
      });
      if (!updated) throw notFound(config.label);
      return this.show(userId, id);
    },

    async remove(userId: number, id: number): Promise<void> {
      await withTransaction(async (tx) => {
        if (!(await config.repo.delete(userId, id, tx))) throw notFound(config.label);
        if (config.entityType) await files.removeAllOf(config.entityType, id, tx);
      });
    },
  };
}

export type SubResourceService = ReturnType<typeof createSubResourceService>;

export const decorators = {
  address: (row: Row, names: Names): Row => ({
    addressType: nameOf(names, row.addressTypeId) ?? '-',
    address: composeAddress(row, names) || '-',
  }),
  currency: (row: Row, names: Names): Row => ({
    currencyNo: nameOf(names, row.currencyId) ?? row.currencyNumber ?? '-',
    currency: nameOf(names, row.currencyId),
    budgetType: nameOf(names, row.budgetTypeId),
    position: nameOf(names, row.positionId) ?? '-',
    workBranch: nameOf(names, row.workBranchId),
    agency: nameOf(names, row.agencyId) ?? '-',
    division: nameOf(names, row.divisionId) ?? '-',
    academicPosition: nameOf(names, row.academicPositionId),
  }),
  education: (row: Row, names: Names): Row => ({
    educationYear: nameOf(names, row.educationYearId) ?? '-',
    educationLevel: nameOf(names, row.educationLevelId) ?? '-',
    educationCertification: nameOf(names, row.educationCertificationId) ?? '-',
    educationalBranch: nameOf(names, row.educationalBranchId) ?? '-',
    educationInstitution: nameOf(names, row.educationInstitutionId) ?? '-',
    yearFinishEducation: nameOf(names, row.yearFinishEducationId),
    country: nameOf(names, row.countryId),
  }),
  educationAdditional: (row: Row, names: Names): Row => ({
    educationYear: nameOf(names, row.educationYearId) ?? '-',
    educationLevel: nameOf(names, row.educationLevelId) ?? '-',
    educationCertifiation: nameOf(names, row.educationCertificationId) ?? '-',
    educationCertification: nameOf(names, row.educationCertificationId) ?? '-',
    educationInstitution: nameOf(names, row.educationInstitutionId) ?? '-',
    leaveType: nameOf(names, row.leaveTypeId),
  }),
  educationAdditionalProgress: (row: Row, names: Names): Row => ({
    reportTopic: nameOf(names, row.reportTopicId) ?? '-',
  }),
  contract: (row: Row, names: Names): Row => ({
    contractType: nameOf(names, row.contractTypeId),
  }),
  leave: (row: Row, names: Names): Row => ({
    leaveType: nameOf(names, row.leaveTypeId) ?? '-',
  }),
  training: (row: Row, names: Names): Row => ({
    educationYear: nameOf(names, row.educationYearId) ?? '-',
    trainingType: nameOf(names, row.trainingTypeId),
    trainingPaymentTypeId: numberOr(row.trainingPaymentTypeId, 2),
    trainingPaymentType:
      TRAINING_PAYMENT_TYPES.find((t) => t.id === numberOr(row.trainingPaymentTypeId, 2))?.name ?? null,
    budgetYear: nameOf(names, row.budgetYearId),
    matchGuideline: row.matchGuideline ?? {},
  }),
};

import { withTransaction } from '../database';
import { AcademicFilters, AcademicRepository } from '../repositories/academic.repository';
import { Row } from '../types/database.types';
import { FileChange } from '../types/file.types';
import { Page, Paging } from '../types/pagination.types';
import { BUDDHIST_OFFSET, toDate } from '../utils/dates';
import { notFound } from '../utils/errors';
import { pageOf } from '../utils/paging';
import { numberOr, textOrNull } from '../utils/rows';
import { FileService } from './file.service';
import { MasterService } from './master.service';

interface Deps {
  master: MasterService;
  files: FileService;
}

const ENTITY = 'academic_service';

export function createAcademicService(academic: AcademicRepository, { master, files }: Deps) {
  function listRow(row: Row): Row {
    const yearBe = numberOr(row.educationYearBe, 0);
    return {
      id: row.id,
      educationYear: yearBe ? yearBe - BUDDHIST_OFFSET : null,
      educationYearBe: yearBe || null,
      name: row.name,
      budgetSourceId: row.budgetSourceId,
      budgetSource: row.budgetSource ?? '-',
      budgetSourceCode: row.budgetSourceCode ?? '',
      ownerId: row.ownerUserId,
      owner: row.owner || '-',
      dateStart: row.dateStart,
      dateEnd: row.dateEnd,
      dateCreated: row.dateCreated,
    };
  }

  function normalise(body: Row): Row {
    const rounds = (Array.isArray(body.rounds) ? (body.rounds as Row[]) : []).map((r) => ({
      no: numberOr(r.no, 0),
      dateStart: toDate(r.dateStart),
      dateEnd: toDate(r.dateEnd),
    }));
    const targets = (Array.isArray(body.targets) ? (body.targets as Row[]) : [])
      .filter((t) => textOrNull(t.name) || numberOr(t.count, 0))
      .map((t, i) => ({ id: i + 1, name: textOrNull(t.name) ?? '', count: numberOr(t.count, 0) }));
    const alumni = (Array.isArray(body.trainingAlumniList) ? (body.trainingAlumniList as Row[]) : [])
      .filter((a) => textOrNull(a.name))
      .map((a, i) => ({ id: i + 1, name: textOrNull(a.name) ?? '' }));
    return { ...body, rounds, targets, trainingAlumniList: alumni };
  }

  return {
    // Education-year filters arrive as master ids whose name is the Buddhist year.
    async yearsFromMasterIds(ids: number[]): Promise<number[]> {
      const years: number[] = [];
      for (const id of ids) {
        const item = await master.item(id);
        const year = numberOr(item?.nameTh, 0);
        if (year) years.push(year);
      }
      return years;
    },

    list(filters: AcademicFilters, paging: Paging): Promise<Page<Row>> {
      return pageOf(
        async () => (await academic.index(filters, paging)).map(listRow),
        () => academic.count(filters),
      );
    },

    report(filters: AcademicFilters, paging: Paging): Promise<Page<Row>> {
      return pageOf(
        async () =>
          (await academic.index(filters, paging)).map((row) => ({
            id: row.id,
            educationYear: row.educationYearBe ? String(row.educationYearBe) : '-',
            name: row.name,
            owner: row.owner || '-',
            budgetSource: row.budgetSource ?? '-',
            teachingIntegration: row.teachingIntegration ?? '',
            suggestion: row.cultureIntegration ?? row.suggestion ?? '',
            researchIntefration: row.researchIntegration ?? '',
            researchIntegration: row.researchIntegration ?? '',
          })),
        () => academic.count(filters),
      );
    },

    async show(id: number): Promise<Row> {
      const row = await academic.show(id);
      if (!row) throw notFound('โครงการบริการวิชาการ');
      const summaryFiles = await files.refsFor(ENTITY, id);
      const {
        ownerUserId,
        subDistrictId,
        districtId,
        provinceId,
        trainingSiteCount,
        educationYearBe,
        ...rest
      } = row;
      return {
        ...rest,
        ownerId: ownerUserId ?? 0,
        subDistrictId: subDistrictId ?? 0,
        districtId: districtId ?? 0,
        provinceId: provinceId ?? 0,
        subDistrictID: subDistrictId ?? 0,
        districtID: districtId ?? 0,
        provinceID: provinceId ?? 0,
        traingingSiteCount: trainingSiteCount ?? 0,
        educationYear: educationYearBe ? Number(educationYearBe) - BUDDHIST_OFFSET : null,
        summaryFiles,
      };
    },

    async create(body: Row, userId: number | null): Promise<number> {
      const data = normalise(body);
      return withTransaction(async (tx) => {
        const id = await academic.create(data, userId, tx);
        await files.applyChanges(ENTITY, id, body.summaryFiles as FileChange[] | undefined, tx);
        return id;
      });
    },

    async update(id: number, body: Row): Promise<void> {
      const data = normalise(body);
      const ok = await withTransaction(async (tx) => {
        const updated = await academic.update(id, data, tx);
        if (updated) await files.applyChanges(ENTITY, id, body.summaryFiles as FileChange[] | undefined, tx);
        return updated;
      });
      if (!ok) throw notFound('โครงการบริการวิชาการ');
    },

    async remove(id: number): Promise<void> {
      await withTransaction(async (tx) => {
        if (!(await academic.softDelete(id, tx))) throw notFound('โครงการบริการวิชาการ');
        await files.removeAllOf(ENTITY, id, tx);
      });
    },

    owners: (keyword?: string) => academic.owners(keyword),
  };
}

export type AcademicService = ReturnType<typeof createAcademicService>;

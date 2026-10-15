import { AcademicRepository } from '../repositories/academic.repository';
import { DashboardRepository } from '../repositories/dashboard.repository';
import { WorkRepository } from '../repositories/work.repository';
import { currentYearBE, sqlYearBE, yearRange, YearType } from '../utils/dates';
import { numberOr } from '../utils/rows';
import { formatMoney, round2 } from '../utils/text';
import { MasterService } from './master.service';

interface Deps {
  dashboard: DashboardRepository;
  researches: WorkRepository;
  articles: WorkRepository;
  textbooks: WorkRepository;
  academic: AcademicRepository;
  master: MasterService;
}

export interface YearWindow {
  yearType: YearType;
  years: number[];
}

const percentOf = (value: number, total: number): number => (total ? round2((value * 100) / total) : 0);

// "1" = 3 years back, "2" = 6 years back on the research/training screens; the academic screens
// send the count itself.
export function resolveYearCount(value: unknown, fallback = 3): number {
  const n = numberOr(value, fallback);
  if (n === 1) return 3;
  if (n === 2) return 6;
  return n > 0 ? Math.min(n, 12) : fallback;
}

export function resolveYearType(value: unknown, calendarCode = '1'): YearType {
  const text = String(value ?? '');
  if (text === 'budget') return 'budget';
  if (text === 'education' || text === '2') return 'education';
  if (text === calendarCode) return calendarCode === '1' ? 'calendar' : 'budget';
  return 'calendar';
}

export function windowOf(yearType: YearType, year: unknown, count: unknown, fallbackCount = 3): YearWindow {
  const last = numberOr(year, 0) || currentYearBE(yearType);
  return { yearType, years: yearRange(last, resolveYearCount(count, fallbackCount)) };
}

export function createDashboardService({
  dashboard,
  researches,
  articles,
  textbooks,
  academic,
  master,
}: Deps) {
  return {
    async personnelByAgency() {
      const [counts, agencies] = await Promise.all([dashboard.personnelByAgency(), master.ofType('agency')]);
      const byAgency = new Map(counts.map((c) => [c.agencyId, c.total]));
      const grand = counts.reduce((sum, c) => sum + c.total, 0);
      const label: string[] = [];
      const data: number[] = [];
      const free: number[] = [];
      const percent: number[] = [];
      for (const agency of agencies) {
        const total = byAgency.get(agency.id) ?? 0;
        label.push(agency.nameTh);
        data.push(total);
        free.push(Math.max((agency.amount ?? 0) - total, 0));
        percent.push(percentOf(total, grand));
      }
      const unassigned = byAgency.get(null) ?? 0;
      if (unassigned) {
        label.push('ยังไม่ระบุหน่วยงาน');
        data.push(unassigned);
        free.push(0);
        percent.push(percentOf(unassigned, grand));
      }
      return { label, data, free, percent, total: grand };
    },

    async personnelByEducationLevel() {
      const [rows, types, levels] = await Promise.all([
        dashboard.personnelByEducationLevel(),
        master.ofType('personnelType'),
        master.ofType('educationLevel'),
      ]);
      return {
        items: types.map((type) => {
          const own = rows.filter((r) => numberOr(r.personnelTypeId, 0) === type.id);
          const total = own.reduce((sum, r) => sum + numberOr(r.total, 0), 0);
          const data = levels.map((level) =>
            own
              .filter((r) => numberOr(r.educationLevelId, 0) === level.id)
              .reduce((s, r) => s + numberOr(r.total, 0), 0),
          );
          const missing = own
            .filter((r) => !r.educationLevelId)
            .reduce((s, r) => s + numberOr(r.total, 0), 0);
          const label = levels.map((l) => l.nameTh);
          if (missing) {
            label.push('ไม่ระบุ');
            data.push(missing);
          }
          return {
            type: `ข้อมูลระดับวุฒิการศึกษา${type.nameTh}`,
            label,
            data,
            percent: data.map((d) => percentOf(d, total)),
            total,
          };
        }),
      };
    },

    async personnelByAcademicPosition() {
      const [rows, types, positions] = await Promise.all([
        dashboard.personnelByAcademicPosition(),
        master.ofType('personnelType'),
        master.ofType('academicPosition'),
      ]);
      return {
        items: types.map((type) => {
          const own = rows.filter((r) => numberOr(r.personnelTypeId, 0) === type.id);
          const total = own.reduce((sum, r) => sum + numberOr(r.total, 0), 0);
          const data = positions.map((p) =>
            own
              .filter((r) => numberOr(r.academicPositionId, 0) === p.id)
              .reduce((s, r) => s + numberOr(r.total, 0), 0),
          );
          const missing = own
            .filter((r) => !r.academicPositionId)
            .reduce((s, r) => s + numberOr(r.total, 0), 0);
          const label = positions.map((p) => p.nameTh);
          if (missing) {
            label.push('ไม่มีตำแหน่งวิชาการ');
            data.push(missing);
          }
          return {
            type: `ข้อมูลตำแหน่งวิชาการ${type.nameTh}`,
            label,
            data,
            percent: data.map((d) => percentOf(d, total)),
            total,
          };
        }),
      };
    },

    // Count of works per year for the three research types; the last element of summary/percent
    // is the grand total, which the frontend reads as the "total" column.
    async researchPercent(window: YearWindow) {
      const yearSql = sqlYearBE('w.date_publish', window.yearType);
      const [r, a, t] = await Promise.all([
        researches.countByYear(yearSql, window.years),
        articles.countByYear(yearSql, window.years),
        textbooks.countByYear(yearSql, window.years),
      ]);
      const research = window.years.map((y) => r.get(y) ?? 0);
      const article = window.years.map((y) => a.get(y) ?? 0);
      const textbook = window.years.map((y) => t.get(y) ?? 0);
      const summary = window.years.map((_, i) => research[i]! + article[i]! + textbook[i]!);
      const grand = summary.reduce((s, v) => s + v, 0);
      const percent = summary.map((v) => percentOf(v, grand));
      return {
        years: window.years.map(String),
        research: [...research, research.reduce((s, v) => s + v, 0)],
        article: [...article, article.reduce((s, v) => s + v, 0)],
        textbook: [...textbook, textbook.reduce((s, v) => s + v, 0)],
        summary: [...summary, grand],
        percent: [...percent, grand ? 100 : 0],
      };
    },

    async researchByPerson(
      window: YearWindow,
      leaderIds: number[],
      agencyId: number | null,
      researchIds: number[],
    ) {
      const userIds = leaderIds.length
        ? leaderIds
        : agencyId
          ? await dashboard.personnelInAgency(agencyId)
          : [];
      const [counts, names] = await Promise.all([
        dashboard.researchCountsByPerson(
          sqlYearBE('w.date_publish', window.yearType),
          window.years,
          userIds,
          researchIds,
        ),
        dashboard.personnelNames(userIds),
      ]);
      const data = userIds.map((userId) =>
        window.years.map((year) => counts.find((c) => c.userId === userId && c.year === year)?.total ?? 0),
      );
      const summary = window.years.map((_, i) => data.reduce((s, row) => s + (row[i] ?? 0), 0));
      const grand = summary.reduce((s, v) => s + v, 0);
      return {
        labels: userIds.map((id) => names.get(id) ?? `#${id}`),
        years: window.years.map(String),
        data,
        summary: [...summary, grand],
        percent: summary.map((v) => percentOf(v, grand)),
      };
    },

    async researchByAgency(window: YearWindow, researchIds: number[]) {
      const [counts, agencies] = await Promise.all([
        dashboard.researchCountsByAgency(
          sqlYearBE('w.date_publish', window.yearType),
          window.years,
          researchIds,
        ),
        master.ofType('agency'),
      ]);
      const label = agencies.map((a) => a.nameTh);
      const datas = agencies.map((a) =>
        window.years.map((year) => counts.find((c) => c.agencyId === a.id && c.year === year)?.total ?? 0),
      );
      const other = window.years.map(
        (year) => counts.find((c) => c.agencyId === null && c.year === year)?.total ?? 0,
      );
      if (other.some((v) => v > 0)) {
        label.push('ไม่ระบุหน่วยงาน');
        datas.push(other);
      }
      const summary = window.years.map((_, i) => datas.reduce((s, row) => s + (row[i] ?? 0), 0));
      const grand = summary.reduce((s, v) => s + v, 0);
      return {
        label,
        years: window.years.map(String),
        datas,
        summary: [...summary, grand],
        percent: summary.map((v) => percentOf(v, grand)),
      };
    },

    async researchFunding(window: YearWindow) {
      const rows = await dashboard.fundingByYear(sqlYearBE('w.date_publish', window.yearType), window.years);
      const pick = (scope: string) =>
        window.years.map((year) => rows.find((r) => r.scope === scope && r.year === year)?.amount ?? 0);
      const internal = pick('internal');
      const external = pick('external');
      const summary = window.years.map((_, i) => internal[i]! + external[i]!);
      const money = (values: number[]) => {
        const total = values.reduce((s, v) => s + v, 0);
        return [...values, total].map((v) => (v ? formatMoney(v) : '-'));
      };
      return {
        year: window.years.map(String),
        internal: money(internal),
        external: money(external),
        summary: money(summary),
      };
    },

    async academicByOwner(window: YearWindow, ownerIds: number[]) {
      const [rows, names] = await Promise.all([
        academic.summaryByOwner(ownerIds, sqlYearBE('a.date_start', window.yearType), window.years),
        dashboard.personnelNames(ownerIds),
      ]);
      return {
        years: window.years.map(String),
        items: ownerIds.map((ownerId) => ({
          label: names.get(ownerId) ?? `#${ownerId}`,
          data: window.years.map(
            (year) => rows.find((r) => r.ownerId === ownerId && r.year === year)?.total ?? 0,
          ),
        })),
      };
    },

    async academicByBudgetSource(window: YearWindow, measure: 'amount' | 'total') {
      const [rows, sources] = await Promise.all([
        academic.summaryByBudgetSource(sqlYearBE('a.date_start', window.yearType), window.years),
        master.ofType('budgetSource'),
      ]);
      return {
        years: window.years.map(String),
        items: sources.map((source) => ({
          label: source.nameTh,
          code: source.code,
          data: window.years.map((year) => {
            const row = rows.find((r) => r.budgetSourceId === source.id && r.year === year);
            return row ? (measure === 'amount' ? round2(row.amount) : row.total) : 0;
          }),
        })),
      };
    },
  };
}

export type DashboardService = ReturnType<typeof createDashboardService>;

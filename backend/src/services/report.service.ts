import { LeaveReportFilters, ReportRepository } from '../repositories/report.repository';
import { Row } from '../types/database.types';
import { Paging } from '../types/pagination.types';
import { daysBetween, sqlYearBE, toDate } from '../utils/dates';
import { numberOr } from '../utils/rows';
import { fullName, round2 } from '../utils/text';
import { YearWindow } from './dashboard.service';

export interface TrainingReportInput {
  agencyIds: number[];
  trainingTypeIds: number[];
  window: YearWindow;
}

// Full-day leaves count in days; half-day leaves (morning/afternoon) count in hours.
export function leaveAmount(row: Row): number {
  const start = toDate(row.dateLeaveStart);
  const end = toDate(row.dateLeaveEnd);
  if (!start || !end) return 0;
  if (numberOr(row.leaveRangeType, 1) === 1) return daysBetween(start, end);
  return round2(Math.max(0, (end.getTime() - start.getTime()) / 3_600_000));
}

export function createReportService(reports: ReportRepository) {
  return {
    async leaves(filters: LeaveReportFilters, paging: Paging) {
      const { items, total } = await reports.leaves(filters, paging);
      return {
        userLeave: items.map((row) => ({
          id: row.id,
          nameTh: fullName(row.prefix as string, row.firstname as string, row.lastname as string),
          nameEn: fullName(row.prefixEn as string, row.firstnameEn as string, row.lastnameEn as string),
          workStartDate: row.dateStartedAtSwu,
          start: row.dateLeaveStart,
          end: row.dateLeaveEnd,
          amount: leaveAmount(row),
          unit: numberOr(row.leaveRangeType, 1) === 1 ? 'วัน' : 'ชั่วโมง',
          leaveType: row.leaveType ?? '-',
          agency: row.agency ?? '-',
          remark: row.remark ?? '',
        })),
        summary: [],
        total,
      };
    },

    async trainings(input: TrainingReportInput, paging: Paging) {
      const { items, total } = await reports.trainings(
        {
          agencyIds: input.agencyIds,
          trainingTypeIds: input.trainingTypeIds,
          yearSql: sqlYearBE('t.date_training_start', input.window.yearType),
          years: input.window.years,
        },
        paging,
      );
      return {
        userTrainingList: items.map((row) => {
          const stats = (row.stats as Record<string, number> | null) ?? {};
          return {
            id: row.id,
            prefix: row.prefix ?? '',
            firstName: row.firstName ?? '',
            lastName: row.lastName ?? '',
            position: row.position ?? '-',
            academicPosition: row.academicPosition ?? '-',
            educationCert: row.educationCert ?? '-',
            dateTrainingStart: row.dateTrainingStart,
            trainingStatistics: input.window.years.map((year) => ({
              val: String(year),
              amount: numberOr(stats[String(year)], 0),
            })),
          };
        }),
        summary: input.window.years.map((year) => ({ year: String(year) })),
        total,
      };
    },
  };
}

export type ReportService = ReturnType<typeof createReportService>;

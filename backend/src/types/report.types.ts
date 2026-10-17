import { YearWindow } from './dashboard.types';

export interface LeaveReportFilters {
  keyword?: string | undefined;
  agencyIds?: number[] | undefined;
  leaveTypeIds?: number[] | undefined;
  dateStart?: Date | undefined;
  dateEnd?: Date | undefined;
}

export interface TrainingReportFilters {
  agencyIds?: number[] | undefined;
  trainingTypeIds?: number[] | undefined;
  yearSql: string;
  years: number[];
}

export interface TrainingReportInput {
  agencyIds: number[];
  trainingTypeIds: number[];
  window: YearWindow;
}

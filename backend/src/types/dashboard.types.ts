import { AcademicRepository } from '../repositories/academic.repository';
import { DashboardRepository } from '../repositories/dashboard.repository';
import { WorkRepository } from '../repositories/work.repository';
import { MasterService } from '../services/master.service';
import { YearType } from './date.types';

export interface DashboardServiceDeps {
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

export interface AgencyTotalRow {
  agencyId: number | null;
  total: number;
}

export interface PersonYearTotalRow {
  userId: number;
  year: number;
  total: number;
}

export interface AgencyYearTotalRow {
  agencyId: number | null;
  year: number;
  total: number;
}

export interface FundingYearRow {
  scope: string;
  year: number;
  amount: number;
  total: number;
}

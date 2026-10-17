import { FileService } from '../services/file.service';
import { MasterService } from '../services/master.service';

export interface AcademicFilters {
  keyword?: string | undefined;
  educationYears?: number[] | undefined;
  budgetSourceIds?: number[] | undefined;
  ownerIds?: number[] | undefined;
}

export interface AcademicServiceDeps {
  master: MasterService;
  files: FileService;
}

export interface AcademicOwnerYearRow {
  ownerId: number;
  year: number;
  total: number;
}

export interface AcademicBudgetYearRow {
  budgetSourceId: number;
  year: number;
  total: number;
  amount: number;
}

import { AcademicService } from '../services/academic.service';
import { MasterService } from '../services/master.service';
import { PersonnelService } from '../services/personnel.service';
import { WorkService } from '../services/work.service';

export interface ImportResult {
  imported: number;
  skipped: number;
  errors: string[];
}

export interface ImportServiceDeps {
  master: MasterService;
  personnel: PersonnelService;
  researches: WorkService;
  articles: WorkService;
  textbooks: WorkService;
  academic: AcademicService;
  findUserIdByEmail: (email: string) => Promise<number | null>;
}

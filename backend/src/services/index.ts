import { AcademicRepository } from '../repositories/academic.repository';
import { ActivityLogRepository } from '../repositories/activityLog.repository';
import { DashboardRepository } from '../repositories/dashboard.repository';
import { FileRepository } from '../repositories/file.repository';
import { MasterRepository } from '../repositories/master.repository';
import { PersonnelRepository } from '../repositories/personnel.repository';
import {
  addressRepository,
  contractRepository,
  currencyRepository,
  educationAdditionalProgressRepository,
  educationAdditionalRepository,
  educationRepository,
  leaveRepository,
  trainingRepository,
} from '../repositories/personnelSub.repository';
import { ReportRepository } from '../repositories/report.repository';
import { RoleRepository } from '../repositories/role.repository';
import { SessionRepository } from '../repositories/session.repository';
import { UserRepository } from '../repositories/user.repository';
import { articleRepository, researchRepository, textbookRepository } from '../repositories/work.repository';
import { createAcademicService } from './academic.service';
import { createAccountService } from './account.service';
import { createActivityService } from './activity.service';
import { createAuthService } from './auth.service';
import { createDashboardService } from './dashboard.service';
import { createFileService } from './file.service';
import { createImportService } from './import.service';
import { createMasterService } from './master.service';
import { createPersonnelService } from './personnel.service';
import { createSubResourceService, decorators } from './personnelSub.service';
import { createReportService } from './report.service';
import { createRoleService } from './role.service';
import { createTokenService } from './token.service';
import { createWorkService } from './work.service';

export const userRepository = new UserRepository();
export const sessionRepository = new SessionRepository();
export const roleRepository = new RoleRepository();
export const masterRepository = new MasterRepository();
export const activityLogRepository = new ActivityLogRepository();
export const fileRepository = new FileRepository();
export const personnelRepository = new PersonnelRepository();
export const academicRepository = new AcademicRepository();
export const dashboardRepository = new DashboardRepository();
export const reportRepository = new ReportRepository();

export const tokenService = createTokenService(sessionRepository);
export const masterService = createMasterService(masterRepository);
export const fileService = createFileService(fileRepository);
export const accountService = createAccountService({
  users: userRepository,
  roles: roleRepository,
  tokens: tokenService,
});
export const authService = createAuthService({
  users: userRepository,
  roles: roleRepository,
  personnel: personnelRepository,
  tokens: tokenService,
  account: accountService,
});
export const roleService = createRoleService(roleRepository);
export const activityService = createActivityService({
  logs: activityLogRepository,
  users: userRepository,
  roles: roleRepository,
});
export const personnelService = createPersonnelService({
  users: userRepository,
  personnel: personnelRepository,
  roles: roleRepository,
  currencies: currencyRepository,
  master: masterService,
  files: fileService,
  tokens: tokenService,
});

const subDeps = { users: userRepository, master: masterService, files: fileService };
export const personnelSubServices = {
  address: createSubResourceService(
    {
      repo: addressRepository,
      label: 'ที่อยู่',
      entityType: null,
      listKey: 'addressList',
      decorate: decorators.address,
    },
    subDeps,
  ),
  currency: createSubResourceService(
    {
      repo: currencyRepository,
      label: 'ข้อมูลการถือครองอัตรา',
      entityType: 'personnel_currency',
      listKey: 'currencyList',
      decorate: decorators.currency,
    },
    subDeps,
  ),
  education: createSubResourceService(
    {
      repo: educationRepository,
      label: 'ข้อมูลการศึกษา',
      entityType: 'personnel_education',
      listKey: 'educations',
      decorate: decorators.education,
    },
    subDeps,
  ),
  educationAdditional: createSubResourceService(
    {
      repo: educationAdditionalRepository,
      label: 'ข้อมูลการศึกษาต่อ',
      entityType: 'personnel_education_additional',
      listKey: 'educations',
      decorate: decorators.educationAdditional,
    },
    subDeps,
  ),
  educationAdditionalProgress: createSubResourceService(
    {
      repo: educationAdditionalProgressRepository,
      label: 'รายงานความก้าวหน้าการศึกษาต่อ',
      entityType: 'personnel_education_additional_progress',
      listKey: 'educations',
      decorate: decorators.educationAdditionalProgress,
    },
    subDeps,
  ),
  contract: createSubResourceService(
    {
      repo: contractRepository,
      label: 'ข้อมูลการต่อสัญญา',
      entityType: 'personnel_contract',
      listKey: 'contracts',
      decorate: decorators.contract,
    },
    subDeps,
  ),
  leave: createSubResourceService(
    {
      repo: leaveRepository,
      label: 'ข้อมูลการลา',
      entityType: 'personnel_leave',
      listKey: 'leaves',
      decorate: decorators.leave,
    },
    subDeps,
  ),
  training: createSubResourceService(
    {
      repo: trainingRepository,
      label: 'ข้อมูลการฝึกอบรม',
      entityType: 'personnel_training',
      listKey: 'trainings',
      decorate: decorators.training,
    },
    subDeps,
  ),
};

const workDeps = { master: masterService, files: fileService };
export const researchService = createWorkService(researchRepository, workDeps);
export const articleService = createWorkService(articleRepository, workDeps);
export const textbookService = createWorkService(textbookRepository, workDeps);
export const academicService = createAcademicService(academicRepository, workDeps);
export const dashboardService = createDashboardService({
  dashboard: dashboardRepository,
  researches: researchRepository,
  articles: articleRepository,
  textbooks: textbookRepository,
  academic: academicRepository,
  master: masterService,
});
export const reportService = createReportService(reportRepository);
export const importService = createImportService({
  master: masterService,
  personnel: personnelService,
  researches: researchService,
  articles: articleService,
  textbooks: textbookService,
  academic: academicService,
  findUserIdByEmail: async (email) => (await userRepository.findByUsername(email))?.id ?? null,
});

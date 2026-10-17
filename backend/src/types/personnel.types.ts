import { PersonnelRepository } from '../repositories/personnel.repository';
import { RoleRepository } from '../repositories/role.repository';
import { SubResourceRepository } from '../repositories/subResource.repository';
import { UserRepository } from '../repositories/user.repository';
import { FileService } from '../services/file.service';
import { MasterService } from '../services/master.service';
import { TokenService } from '../services/token.service';
import { Row } from './database.types';

export interface PersonnelFilters {
  keyword?: string | undefined;
  agencyIds?: number[] | undefined;
  personnelStatusIds?: number[] | undefined;
  personnelTypeIds?: number[] | undefined;
  dateStartedAtSwuA?: Date | undefined;
  dateStartedAtSwuB?: Date | undefined;
  userIds?: number[] | undefined;
  enabledOnly?: boolean | undefined;
}

export interface PersonnelBody {
  username?: string;
  password?: string;
  enabled?: boolean | number | string;
  roles?: number[];
  info?: Row;
}

export interface PersonnelHistoryBody {
  personnelHistory?: Row;
  currentAddress?: Row;
}

export interface PersonnelServiceDeps {
  users: UserRepository;
  personnel: PersonnelRepository;
  roles: RoleRepository;
  currencies: SubResourceRepository;
  master: MasterService;
  files: FileService;
  tokens: TokenService;
}

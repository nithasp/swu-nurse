import { AuthUser, SessionSource } from './auth.types';
import { Row } from './database.types';

export interface GraphQLContext {
  user: AuthUser | null;
  source: SessionSource;
}

export interface PageInput {
  offset?: number | null;
  max?: number | null;
}

export interface PageArgs {
  page?: PageInput | null;
  keyword?: string | null;
}

export interface IdArgs {
  id: number;
}

export interface WorkListArgs extends PageArgs {
  recordYears?: number[] | null;
  ownerIds?: number[] | null;
}

export interface RoleListArgs extends PageArgs {
  enabled?: boolean | null;
}

export interface MasterDataArgs {
  type: string;
  parentId?: number | null;
  parentCode?: string | null;
  keyword?: string | null;
}

export interface PersonnelListArgs extends PageArgs {
  agencyIds?: number[] | null;
  personnelStatusIds?: number[] | null;
}

export interface AcademicListArgs extends PageArgs {
  budgetSourceIds?: number[] | null;
  ownerIds?: number[] | null;
}

export interface HistoryArgs extends PageArgs {
  roleIds?: number[] | null;
  moduleCodes?: string[] | null;
}

export interface YearWindowArgs {
  yearType?: string | null;
  year?: number | null;
  count?: number | null;
}

export interface YearCountArgs {
  year?: number | null;
  count?: number | null;
}

export interface LoginArgs {
  username: string;
  password: string;
}

export interface MasterCreateArgs {
  type: string;
  input: Row;
}

export interface MasterUpdateArgs extends MasterCreateArgs {
  id: number;
}

export interface MasterDeleteArgs {
  type: string;
  id: number;
}

export interface RoleInputArgs {
  name: string;
  enabled?: boolean | null;
  permissionIds?: number[] | null;
}

export interface RoleCreateArgs {
  input: RoleInputArgs;
}

export interface RoleUpdateArgs extends RoleCreateArgs {
  id: number;
}

export interface RowInputArgs {
  input: Row;
}

export interface RowUpdateArgs extends RowInputArgs {
  id: number;
}

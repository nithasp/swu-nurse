import { ActivityLogRepository } from '../repositories/activityLog.repository';
import { RoleRepository } from '../repositories/role.repository';
import { UserRepository } from '../repositories/user.repository';

export type ActivityAction =
  | 'LOGIN'
  | 'LOGIN_FAILED'
  | 'LOGOUT'
  | 'REGISTER'
  | 'VIEW'
  | 'CREATE'
  | 'UPDATE'
  | 'DELETE'
  | 'EXPORT'
  | 'IMPORT'
  | 'UPLOAD';

export interface NewActivityLog {
  userId?: number | null;
  username?: string | null;
  name?: string | null;
  roleId?: number | null;
  roleName?: string | null;
  moduleCode?: string | null;
  moduleName?: string | null;
  action: ActivityAction;
  method?: string | null;
  path?: string | null;
  statusCode?: number | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface ActivityLog {
  id: number;
  dateCreated: Date;
  userId: number | null;
  username: string | null;
  name: string | null;
  roleId: number | null;
  roleName: string | null;
  moduleCode: string | null;
  module: string | null;
  action: string;
  ipAddress: string | null;
}

export interface ActivityFilters {
  keyword?: string | undefined;
  roleIds?: number[] | undefined;
  moduleCodes?: string[] | undefined;
  from?: Date | undefined;
  to?: Date | undefined;
}

// Which sidebar menu a request path belongs to, for the usage history page.
export interface ModuleRule {
  pattern: RegExp;
  module: string;
}

// What a handler asks to be written to the history, overriding what the path implies.
export interface ActivityNote {
  action: ActivityAction;
  moduleCode: string;
  userId?: number | null;
  username?: string | null;
}

export interface ActivityServiceDeps {
  logs: ActivityLogRepository;
  users: UserRepository;
  roles: RoleRepository;
}

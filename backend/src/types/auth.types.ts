import { PersonnelRepository } from '../repositories/personnel.repository';
import { RoleRepository } from '../repositories/role.repository';
import { UserRepository } from '../repositories/user.repository';
import { AccountService } from '../services/account.service';
import { TokenService } from '../services/token.service';

export interface AuthUser {
  userId: number;
  sessionId: string;
  isDemo: boolean;
}

export interface AccessTokenPayload {
  userId: number;
  sid: string;
  demo?: boolean;
}

export interface Profile {
  id: number;
  username: string;
  firstname: string;
  lastname: string;
  email: string;
  selectedRoleId: number;
  roleName: string;
  isDemo: boolean;
}

export interface RoleOption {
  id: number;
  name: string;
}

export interface LoginResult {
  token: string;
  profile: Profile;
  roles: RoleOption[];
  setFirstTimePass: boolean;
}

export interface SessionSource {
  ipAddress?: string | null;
  userAgent?: string | null;
}

export interface SessionRecord {
  id: string;
  userId: number;
  isDemo: boolean;
  expiresAt: Date;
}

export interface RegisterInput {
  username: string;
  password: string;
  firstname: string;
  lastname: string;
}

export interface RegisterResult {
  id: number;
  username: string;
}

export interface AuthServiceDeps {
  users: UserRepository;
  roles: RoleRepository;
  personnel: PersonnelRepository;
  tokens: TokenService;
  account: AccountService;
}

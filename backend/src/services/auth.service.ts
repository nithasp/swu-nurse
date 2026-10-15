import { config } from '../config';
import { withTransaction } from '../database';
import { PersonnelRepository } from '../repositories/personnel.repository';
import { RoleRepository } from '../repositories/role.repository';
import { UserRepository } from '../repositories/user.repository';
import { LoginResult, SessionSource } from '../types/auth.types';
import { UserRecord } from '../types/user.types';
import { AppError } from '../utils/errors';
import { AccountService } from './account.service';
import { hashPassword, spendVerifyTime, verifyPassword } from './password.service';
import { TokenService } from './token.service';

interface Deps {
  users: UserRepository;
  roles: RoleRepository;
  personnel: PersonnelRepository;
  tokens: TokenService;
  account: AccountService;
}

export interface RegisterInput {
  username: string;
  password: string;
  firstname: string;
  lastname: string;
}

const INVALID_LOGIN = 'ชื่อผู้ใช้งานหรือรหัสผ่านไม่ถูกต้อง';

export function createAuthService({ users, roles, personnel, tokens, account }: Deps) {
  async function startSession(
    user: UserRecord,
    isDemo: boolean,
    source: SessionSource,
  ): Promise<LoginResult> {
    const options = await users.rolesOf(user.id);
    if (!options.length) throw new AppError('บัญชีนี้ยังไม่ได้รับสิทธิ์การใช้งาน', 403, 'forbidden');
    const current = options.find((role) => role.id === user.selectedRoleId) ?? null;
    if (!current || options.length === 1) {
      const chosen = options[0]!;
      if (user.selectedRoleId !== chosen.id) await users.setSelectedRole(user.id, chosen.id);
      user = { ...user, selectedRoleId: chosen.id };
    }
    const token = await tokens.issueSession(user.id, isDemo, source);
    const profile = await account.toProfile(user);
    return { token, profile, roles: options, setFirstTimePass: user.firstTimePass };
  }

  return {
    async login(username: string, password: string, source: SessionSource): Promise<LoginResult> {
      const stored = await users.findCredentials(username);
      if (!stored) {
        await spendVerifyTime();
        throw new AppError(INVALID_LOGIN, 401, 'invalid_credentials');
      }
      if (!(await verifyPassword(password, stored.passwordHash))) {
        throw new AppError(INVALID_LOGIN, 401, 'invalid_credentials');
      }
      if (!stored.enabled) throw new AppError('บัญชีนี้ถูกปิดการใช้งาน', 403, 'forbidden');
      return startSession(stored, stored.isDemo, source);
    },

    // Signs a visitor in as the shared demo account so the site can be viewed without a login.
    async demoLogin(source: SessionSource): Promise<LoginResult> {
      const user = config.demo.loginEnabled ? await users.findByUsername(config.demo.username) : null;
      if (!user || !user.enabled) throw new AppError('ระบบสาธิตไม่พร้อมใช้งาน', 404, 'not_found');
      return startSession(user, true, source);
    },

    async register(input: RegisterInput): Promise<{ id: number; username: string }> {
      if (!config.selfRegisterEnabled) throw new AppError('ระบบไม่เปิดให้สมัครสมาชิก', 403, 'forbidden');
      if (await users.findByUsername(input.username)) {
        throw new AppError('ชื่อผู้ใช้งานนี้มีอยู่ในระบบแล้ว', 409, 'conflict');
      }
      const role = await roles.findDefault();
      if (!role) throw new AppError('ระบบยังไม่มีสิทธิ์ผู้ใช้เริ่มต้น', 500, 'internal_error');
      const passwordHash = await hashPassword(input.password);
      const id = await withTransaction(async (tx) => {
        const userId = await users.create(
          { username: input.username, passwordHash, firstTimePass: true, enabled: true, roleIds: [role.id] },
          tx,
        );
        await personnel.upsertInfo(userId, { firstname: input.firstname, lastname: input.lastname }, tx);
        return userId;
      });
      return { id, username: input.username };
    },

    async logout(sessionId: string): Promise<void> {
      await tokens.revokeSession(sessionId);
    },
  };
}

export type AuthService = ReturnType<typeof createAuthService>;

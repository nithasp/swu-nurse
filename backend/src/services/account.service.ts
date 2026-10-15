import { PARENT_OF, PERMISSION_TREE } from '../constants/permissions';
import { RoleRepository } from '../repositories/role.repository';
import { UserRepository } from '../repositories/user.repository';
import { Profile, RoleOption } from '../types/auth.types';
import { PermissionModule } from '../types/role.types';
import { UserRecord } from '../types/user.types';
import { AppError, notFound } from '../utils/errors';
import { hashPassword } from './password.service';
import { TokenService } from './token.service';

interface Deps {
  users: UserRepository;
  roles: RoleRepository;
  tokens: TokenService;
}

export function createAccountService({ users, roles, tokens }: Deps) {
  async function requireUser(userId: number): Promise<UserRecord> {
    const user = await users.findById(userId);
    if (!user) throw notFound('ผู้ใช้งาน');
    return user;
  }

  async function effectiveRole(user: UserRecord, options?: RoleOption[]): Promise<RoleOption | null> {
    const list = options ?? (await users.rolesOf(user.id));
    return list.find((role) => role.id === user.selectedRoleId) ?? list[0] ?? null;
  }

  async function toProfile(user: UserRecord): Promise<Profile> {
    const role = await effectiveRole(user);
    return {
      id: user.id,
      username: user.username,
      firstname: user.firstname,
      lastname: user.lastname,
      email: user.username,
      selectedRoleId: role?.id ?? 0,
      roleName: role?.name ?? '',
      isDemo: user.isDemo,
    };
  }

  return {
    requireUser,
    toProfile,
    effectiveRole,

    async profile(userId: number): Promise<Profile> {
      return toProfile(await requireUser(userId));
    },

    async rolesOf(userId: number): Promise<RoleOption[]> {
      return users.rolesOf(userId);
    },

    async selectRole(userId: number, roleId: number): Promise<Profile> {
      const user = await requireUser(userId);
      const options = await users.rolesOf(user.id);
      if (!options.some((role) => role.id === roleId)) {
        throw new AppError('ไม่พบสิทธิ์ผู้ใช้ที่เลือก', 400, 'invalid_request');
      }
      await users.setSelectedRole(user.id, roleId);
      return toProfile({ ...user, selectedRoleId: roleId });
    },

    async setFirstTimePassword(userId: number, password: string): Promise<void> {
      const user = await requireUser(userId);
      await users.updatePassword(user.id, await hashPassword(password));
    },

    async changePassword(userId: number, password: string): Promise<void> {
      const user = await requireUser(userId);
      await users.updatePassword(user.id, await hashPassword(password));
      await tokens.revokeAllSessions(user.id);
    },

    // Granted leaf codes plus their parent modules, for the selected role.
    async permissionCodes(userId: number): Promise<Set<string>> {
      const user = await users.findById(userId);
      if (!user) return new Set();
      const role = await effectiveRole(user);
      if (!role) return new Set();
      const codes = await roles.permissionCodesOfRole(role.id);
      const granted = new Set<string>();
      for (const code of codes) {
        granted.add(code);
        const parent = PARENT_OF[code];
        if (parent) granted.add(parent);
      }
      return granted;
    },

    async permissionMenu(userId: number): Promise<PermissionModule[]> {
      const granted = await this.permissionCodes(userId);
      return PERMISSION_TREE.map((module) => {
        const children = (module.children ?? []).map((child) => ({
          code: child.code,
          name: child.name,
          permission: granted.has(child.code),
        }));
        return {
          code: module.code,
          name: module.name,
          permission: granted.has(module.code) || children.some((child) => child.permission),
          children,
        };
      });
    },
  };
}

export type AccountService = ReturnType<typeof createAccountService>;

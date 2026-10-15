import { PARENT_OF } from '../constants/permissions';
import { RoleRepository } from '../repositories/role.repository';
import { Paging } from '../types/pagination.types';
import { Permission, Role, RoleFilters, RoleInput } from '../types/role.types';
import { AppError, notFound } from '../utils/errors';
import { pageOf } from '../utils/paging';

export function createRoleService(roles: RoleRepository) {
  // Choosing a sub-menu grants the module that holds it, so the sidebar can show the group.
  async function withParents(permissionIds: number[]): Promise<number[]> {
    const all = await roles.allPermissions();
    const byId = new Map(all.map((p) => [p.id, p]));
    const byCode = new Map(all.map((p) => [p.code, p]));
    const ids = new Set<number>();
    for (const id of permissionIds) {
      const permission = byId.get(id);
      if (!permission) continue;
      ids.add(id);
      const parentCode = PARENT_OF[permission.code];
      const parent = parentCode ? byCode.get(parentCode) : undefined;
      if (parent) ids.add(parent.id);
    }
    return [...ids];
  }

  return {
    list(filters: RoleFilters, paging: Paging) {
      return pageOf(
        () => roles.index(filters, paging),
        () => roles.count(filters),
      );
    },

    async show(id: number): Promise<Role> {
      const role = await roles.show(id);
      if (!role) throw notFound('สิทธิ์ผู้ใช้งาน');
      return role;
    },

    async create(input: RoleInput): Promise<Role> {
      return roles.create({ ...input, permissionIds: await withParents(input.permissionIds) });
    },

    async update(id: number, input: RoleInput): Promise<Role> {
      const updated = await roles.update(id, {
        ...input,
        permissionIds: await withParents(input.permissionIds),
      });
      if (!updated) throw notFound('สิทธิ์ผู้ใช้งาน');
      return updated;
    },

    async remove(id: number): Promise<void> {
      const role = await roles.show(id);
      if (!role) throw notFound('สิทธิ์ผู้ใช้งาน');
      if (role.isFixed) throw new AppError('สิทธิ์นี้เป็นค่าเริ่มต้นของระบบ ไม่สามารถลบได้', 400);
      if (await roles.userCount(id))
        throw new AppError('มีผู้ใช้งานที่ใช้สิทธิ์นี้อยู่ ไม่สามารถลบได้', 409, 'conflict');
      await roles.softDelete(id);
    },

    // Leaf permissions only: the modules that have children are granted through those children.
    async permissionOptions(keyword?: string): Promise<Permission[]> {
      const all = await roles.allPermissions();
      const parents = new Set(all.filter((p) => p.parentId !== null).map((p) => p.parentId));
      const leaves = all.filter((p) => !parents.has(p.id));
      if (!keyword) return leaves;
      const needle = keyword.toLowerCase();
      return leaves.filter(
        (p) => p.name.toLowerCase().includes(needle) || p.code.toLowerCase().includes(needle),
      );
    },

    async allRoles(): Promise<Role[]> {
      return roles.index({}, { offset: 0, max: null });
    },
  };
}

export type RoleService = ReturnType<typeof createRoleService>;

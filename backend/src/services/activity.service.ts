import { config } from '../config';
import { PERMISSION_TREE } from '../constants/permissions';
import { logger } from '../logger';
import { ActivityLogRepository } from '../repositories/activityLog.repository';
import { RoleRepository } from '../repositories/role.repository';
import { UserRepository } from '../repositories/user.repository';
import { ActivityFilters, ActivityLog, NewActivityLog } from '../types/activityLog.types';
import { Page, Paging } from '../types/pagination.types';
import { fullName } from '../utils/text';
import { pageOf } from '../utils/paging';

interface Deps {
  logs: ActivityLogRepository;
  users: UserRepository;
  roles: RoleRepository;
}

export function createActivityService({ logs, users, roles }: Deps) {
  const pendingWrites = new Set<Promise<void>>();

  async function enrich(entry: NewActivityLog): Promise<NewActivityLog> {
    if (!entry.userId || entry.username) return entry;
    const user = await users.findById(entry.userId);
    if (!user) return entry;
    const options = await users.rolesOf(user.id);
    const role = options.find((r) => r.id === user.selectedRoleId) ?? options[0] ?? null;
    return {
      ...entry,
      username: user.username,
      name: fullName(user.firstname, user.lastname),
      roleId: role?.id ?? null,
      roleName: role?.name ?? null,
    };
  }

  return {
    // Written after the response is sent, so recording never slows or fails a request.
    record(entry: NewActivityLog): void {
      const write: Promise<void> = enrich(entry)
        .then((full) => logs.create(full))
        .catch((err: unknown) => logger.error({ err }, 'could not save activity entry'))
        .finally(() => pendingWrites.delete(write));
      pendingWrites.add(write);
    },

    async flush(): Promise<void> {
      await new Promise((resolve) => setImmediate(resolve));
      await Promise.all(pendingWrites);
    },

    list(filters: ActivityFilters, paging: Paging): Promise<Page<ActivityLog>> {
      return pageOf(
        () => logs.index(filters, paging),
        () => logs.count(filters),
      );
    },

    async roleOptions(): Promise<{ id: number; name: string }[]> {
      const all = await roles.index({}, { offset: 0, max: null });
      return all.map((role) => ({ id: role.id, name: role.name }));
    },

    moduleOptions(): { id: string; name: string }[] {
      return PERMISSION_TREE.flatMap((module) =>
        module.children?.length
          ? module.children.map((child) => ({ id: child.code, name: child.name }))
          : [{ id: module.code, name: module.name }],
      );
    },

    purgeExpired(): Promise<number> {
      return logs.deleteOlderThan(config.activityLogRetentionDays);
    },
  };
}

export type ActivityService = ReturnType<typeof createActivityService>;

import { withTransaction } from '../database';
import {
  PERSONNEL_INFO_COLUMNS,
  PersonnelFilters,
  PersonnelRepository,
} from '../repositories/personnel.repository';
import { RoleRepository } from '../repositories/role.repository';
import { SubResourceRepository } from '../repositories/subResource.repository';
import { UserRepository } from '../repositories/user.repository';
import { Queryable, Row } from '../types/database.types';
import { Page, Paging } from '../types/pagination.types';
import { ageYears, thaiDuration, toDate } from '../utils/dates';
import { AppError, notFound } from '../utils/errors';
import { pageOf } from '../utils/paging';
import { csvIds, idOrNull, numberOr, toCamel } from '../utils/rows';
import { fullName } from '../utils/text';
import { FileService } from './file.service';
import { MasterService } from './master.service';
import { hashPassword } from './password.service';
import { TokenService } from './token.service';

interface Deps {
  users: UserRepository;
  personnel: PersonnelRepository;
  roles: RoleRepository;
  currencies: SubResourceRepository;
  master: MasterService;
  files: FileService;
  tokens: TokenService;
}

export interface PersonnelBody {
  username?: string;
  password?: string;
  enabled?: boolean | number | string;
  roles?: number[];
  info?: Row;
}

const isEnabled = (value: boolean | number | string | undefined, fallback: boolean): boolean =>
  value === undefined ? fallback : value === true || value === 1 || value === '1' || value === 'true';

export const formatCitizenId = (value: unknown): string => {
  const digits = String(value ?? '').replace(/\D/g, '');
  if (digits.length !== 13) return digits;
  return `${digits.slice(0, 1)}-${digits.slice(1, 5)}-${digits.slice(5, 10)}-${digits.slice(10, 12)}-${digits.slice(12)}`;
};

export function toPersonnelSummary(row: Row): Row {
  const dateStartedAtSwu = toDate(row.dateStartedAtSwu);
  const fullname = fullName(row.prefix as string, row.firstname as string, row.lastname as string);
  return {
    id: row.id,
    username: row.username,
    enabled: row.enabled,
    fullname,
    name: fullname,
    fullnameEn: fullName(row.prefixEn as string, row.firstnameEn as string, row.lastnameEn as string),
    prefix: row.prefix ?? '',
    firstname: row.firstname,
    lastname: row.lastname,
    firstnameEn: row.firstnameEn,
    lastnameEn: row.lastnameEn,
    gender: row.gender,
    citizenId: formatCitizenId(row.citizenId),
    age: ageYears(toDate(row.dateOfBirth)) ?? '-',
    dateStartedAtSwu,
    durationSinceStart: thaiDuration(dateStartedAtSwu),
    personnelStatusId: row.personnelStatusId,
    personnelStatus: row.personnelStatus ?? '-',
    personnelTypeId: row.personnelTypeId,
    personnelType: row.personnelType ?? '-',
    agencyId: row.agencyId,
    agency: row.agency ?? '-',
    positionId: row.positionId,
    position: row.position ?? '-',
    academicPositionId: row.academicPositionId,
    academicPosition: row.academicPosition ?? '-',
    division: row.division ?? '-',
  };
}

export function createPersonnelService({ users, personnel, roles, currencies, master, files, tokens }: Deps) {
  function infoFromRow(row: Row | null): Row {
    const info: Row = {};
    for (const spec of PERSONNEL_INFO_COLUMNS) {
      const value = row ? row[toCamel(spec.column)] : null;
      info[spec.field] = spec.type === 'id' || spec.type === 'int' ? (value ?? 0) : (value ?? '');
    }
    info.citizenId = formatCitizenId(row?.citizenId);
    info.nursingAssociationExpireType = numberOr(row?.nursingAssociationExpireType, 1) || 1;
    info.imageId = numberOr(row?.imageId, 0);
    info.image = '';
    return info;
  }

  function normaliseInfo(input: Row): Row {
    const info: Row = { ...input };
    if (info.personnelStatusIds !== undefined && info.personnelStatusId === undefined) {
      info.personnelStatusId = info.personnelStatusIds;
    }
    if (info.citizenId !== undefined)
      info.citizenId = String(info.citizenId ?? '').replace(/\D/g, '') || null;
    delete info.image;
    delete info.personnelStatusIds;
    return info;
  }

  async function applyImage(userId: number, info: Row, db: Queryable): Promise<void> {
    if (info.imageId === undefined) return;
    const requested = numberOr(info.imageId, 0);
    const current = await personnel.info(userId, db);
    const currentImageId = numberOr(current?.imageId, 0);
    if (requested === -1 || requested === 0) {
      if (currentImageId) await files.remove(currentImageId, db);
      await personnel.setImage(userId, null, db);
      return;
    }
    if (requested !== currentImageId) {
      if (currentImageId) await files.remove(currentImageId, db);
      await personnel.setImage(userId, requested, db);
    }
  }

  return {
    list(filters: PersonnelFilters, paging: Paging): Promise<Page<Row>> {
      return pageOf(
        async () => (await personnel.index(filters, paging)).map(toPersonnelSummary),
        () => personnel.count(filters),
      );
    },

    async short(keyword: string | undefined, paging: Paging): Promise<Page<Row>> {
      const { items, total } = await personnel.shortList(keyword, paging);
      return {
        items: items.map((row) => ({
          id: row.id,
          fullname: fullName(row.prefix as string, row.firstname as string, row.lastname as string),
          name: fullName(row.firstname as string, row.lastname as string),
        })),
        total,
      };
    },

    async detail(id: number): Promise<Row> {
      const user = await users.findById(id);
      if (!user) throw notFound('บุคลากร');
      const [info, roles] = await Promise.all([personnel.info(id), users.rolesOf(id)]);
      const detail = infoFromRow(info);
      if (info?.imageId && info.imageKey) {
        const stored = await files.find(info.imageId as number);
        detail.image = stored ? await files.urlOf(stored) : '';
      }
      return { id: user.id, username: user.username, enabled: user.enabled, roles, info: detail };
    },

    async create(body: PersonnelBody): Promise<number> {
      if (!body.username?.trim()) throw new AppError('กรุณากรอกชื่อผู้ใช้งาน', 400, 'invalid_request');
      if (!body.password || body.password.length < 8) {
        throw new AppError('รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร', 400, 'invalid_request');
      }
      if (await users.findByUsername(body.username)) {
        throw new AppError('ชื่อผู้ใช้งานนี้มีอยู่ในระบบแล้ว', 409, 'conflict');
      }
      const roleIds = csvIds(body.roles ?? []);
      if (!roleIds.length) throw new AppError('กรุณาเลือกระดับการใช้งาน', 400, 'invalid_request');
      const passwordHash = await hashPassword(body.password);
      const info = normaliseInfo(body.info ?? {});
      return withTransaction(async (tx) => {
        const userId = await users.create(
          {
            username: body.username!.trim(),
            passwordHash,
            firstTimePass: false,
            enabled: isEnabled(body.enabled, true),
            roleIds,
          },
          tx,
        );
        const { imageId, ...rest } = info;
        await personnel.upsertInfo(userId, rest, tx);
        await applyImage(userId, { imageId }, tx);
        return userId;
      });
    },

    async update(id: number, body: PersonnelBody): Promise<void> {
      const user = await users.findById(id);
      if (!user) throw notFound('บุคลากร');
      if (body.username && body.username.trim().toLowerCase() !== user.username.toLowerCase()) {
        const taken = await users.findByUsername(body.username);
        if (taken && taken.id !== id) throw new AppError('ชื่อผู้ใช้งานนี้มีอยู่ในระบบแล้ว', 409, 'conflict');
      }
      const info = normaliseInfo(body.info ?? {});
      await withTransaction(async (tx) => {
        await users.updateAccount(
          id,
          {
            ...(body.username ? { username: body.username } : {}),
            ...(body.enabled !== undefined ? { enabled: isEnabled(body.enabled, true) } : {}),
          },
          tx,
        );
        if (body.roles !== undefined) {
          const roleIds = csvIds(body.roles);
          if (!roleIds.length) throw new AppError('กรุณาเลือกระดับการใช้งาน', 400, 'invalid_request');
          await users.setRoles(id, roleIds, tx);
        }
        const { imageId, ...rest } = info;
        await personnel.upsertInfo(id, rest, tx);
        await applyImage(id, { imageId }, tx);
      });
      if (body.enabled !== undefined && !isEnabled(body.enabled, true)) await tokens.revokeAllSessions(id);
    },

    async remove(id: number, actingUserId: number): Promise<void> {
      if (id === actingUserId) throw new AppError('ไม่สามารถลบบัญชีของตนเองได้', 400);
      const user = await users.findById(id);
      if (!user) throw notFound('บุคลากร');
      if (user.isDemo) throw new AppError('ไม่สามารถลบบัญชีสาธิตได้', 400);
      await users.softDelete(id);
      await tokens.revokeAllSessions(id);
    },

    async changePassword(id: number, password: string): Promise<void> {
      if (!(await users.findById(id))) throw notFound('บุคลากร');
      await users.updatePassword(id, await hashPassword(password));
      await tokens.revokeAllSessions(id);
    },

    async history(id: number): Promise<Row> {
      if (!(await users.findById(id))) throw notFound('บุคลากร');
      const [history, address, contacts] = await Promise.all([
        personnel.history(id),
        personnel.currentAddress(id),
        personnel.emergencyContacts(id),
      ]);
      const { userId: _h, updatedAt: _hu, ...personnelHistory } = history ?? {};
      const { userId: _a, updatedAt: _au, ...currentAddress } = address ?? {};
      return {
        personnelHistory: {
          dateOfBirth: null,
          nationalityId: 0,
          religionId: 0,
          ethnicityId: 0,
          dateOfRetirement: null,
          maritalStatusId: 0,
          numberOfSibling: 0,
          bloodTypeId: 0,
          bloodTypeRhId: 0,
          militaryServiceStatusId: 0,
          chronicDisease: '',
          orderInSibling: 0,
          ...personnelHistory,
        },
        currentAddress: { ...emptyCurrentAddress(), ...currentAddress },
        emergencyContact: contacts[0] ?? null,
      };
    },

    async updateHistory(id: number, body: { personnelHistory?: Row; currentAddress?: Row }): Promise<void> {
      if (!(await users.findById(id))) throw notFound('บุคลากร');
      await withTransaction(async (tx) => {
        if (body.personnelHistory) {
          const { ageYears: _y, ageMonths: _m, ...history } = body.personnelHistory;
          await personnel.upsertHistory(id, history, tx);
        }
        if (body.currentAddress) await personnel.upsertCurrentAddress(id, body.currentAddress, tx);
      });
    },

    async emergencyContacts(id: number): Promise<Row[]> {
      if (!(await users.findById(id))) throw notFound('บุคลากร');
      return personnel.emergencyContacts(id);
    },

    async saveEmergencyContacts(id: number, contacts: Row[]): Promise<Row[]> {
      if (!(await users.findById(id))) throw notFound('บุคลากร');
      await withTransaction(async (tx) => {
        for (const contact of contacts) {
          if (!hasAnyValue(contact)) continue;
          await personnel.upsertEmergencyContact(id, contact, tx);
        }
      });
      return personnel.emergencyContacts(id);
    },

    async deleteEmergencyContact(id: number, contactId: number): Promise<void> {
      if (!(await personnel.deleteEmergencyContact(id, contactId))) throw notFound('ข้อมูลผู้ติดต่อฉุกเฉิน');
    },

    async cv(id: number): Promise<Row> {
      const info = await personnel.info(id);
      if (!info) throw notFound('บุคลากร');
      const fileId = idOrNull(info.cvFileId);
      if (!fileId) return {};
      const stored = await files.find(fileId);
      if (!stored) return {};
      return { fileId: stored.id, filename: stored.filename, url: await files.urlOf(stored) };
    },

    async setCv(id: number, fileId: number): Promise<void> {
      const info = await personnel.info(id);
      if (!info) throw notFound('บุคลากร');
      const previous = idOrNull(info.cvFileId);
      await personnel.setCv(id, fileId);
      if (previous && previous !== fileId) await files.remove(previous);
    },

    async deleteCv(id: number): Promise<void> {
      const info = await personnel.info(id);
      if (!info) throw notFound('บุคลากร');
      const previous = idOrNull(info.cvFileId);
      await personnel.setCv(id, null);
      if (previous) await files.remove(previous);
    },

    async defaultRoleId(): Promise<number> {
      const role = await roles.findDefault();
      if (!role) throw new AppError('ระบบยังไม่มีสิทธิ์ผู้ใช้เริ่มต้น', 500, 'internal_error');
      return role.id;
    },

    async addCurrency(userId: number, data: Row): Promise<void> {
      await currencies.create(userId, data);
    },

    async namesOf(userIds: number[]): Promise<Map<number, string>> {
      const rows = await personnel.index({ userIds }, { offset: 0, max: null });
      return new Map(
        rows.map((row) => [row.id as number, fullName(row.firstname as string, row.lastname as string)]),
      );
    },

    masterName: (id: unknown) => master.name(idOrNull(id)),
  };
}

function hasAnyValue(contact: Row): boolean {
  const simple = ['prefix', 'firstname', 'middlename', 'lastname', 'relationship'];
  return simple.some((key) => String(contact[key] ?? '').trim() !== '') || numberOr(contact.id, 0) > 0;
}

function emptyCurrentAddress(): Row {
  return {
    houseNo: '',
    village: '',
    building: '',
    floor: '',
    soi: '',
    moo: '',
    room: '',
    street: '',
    subDistrictId: 0,
    districtId: 0,
    provinceId: 0,
    zipcode: '',
    didNumber: '',
    tel: '',
    fax: '',
    website: '',
    universityTel: '',
    internalUniversityTel: '',
    internalUniversityTelConnect: '',
    contactTel: '',
    mobileNumber: '',
    buasriID: '',
    primaryEmail: '',
    secondaryEmail: '',
  };
}

export type PersonnelService = ReturnType<typeof createPersonnelService>;

import { MasterTypeDef } from '../constants/masterTypes';
import { MasterRepository } from '../repositories/master.repository';
import { MasterFilters, MasterInput, MasterItem } from '../types/master.types';
import { Page, Paging } from '../types/pagination.types';
import { AppError, notFound } from '../utils/errors';
import { pageOf } from '../utils/paging';

const LOOKUP_TTL_MS = 30_000;

export interface MasterOption {
  id: number;
  name: string;
  nameTh: string;
  nameEn: string | null;
  code: string | null;
  parentId: number | null;
  parent: string | null;
  amount: number | null;
  no: string;
  typeTh: string;
  zipcodes: string | null;
  dateCreated: Date;
  dateUpdated: Date;
}

// Every list item carries the same keys so each frontend select finds the attribute it binds to
// (`name`, `nameTh`, `nameEn`, `typeTh`, `no`, ...).
export function toOption(item: MasterItem): MasterOption {
  return {
    id: item.id,
    name: item.nameTh,
    nameTh: item.nameTh,
    nameEn: item.nameEn,
    code: item.code,
    parentId: item.parentId,
    parent: item.parentCode,
    amount: item.amount,
    no: item.nameTh,
    typeTh: item.nameTh,
    zipcodes: typeof item.extra.zipcodes === 'string' ? item.extra.zipcodes : null,
    dateCreated: item.dateCreated,
    dateUpdated: item.dateUpdated,
  };
}

export function createMasterService(master: MasterRepository) {
  let cache: { at: number; byId: Map<number, MasterItem>; byType: Map<string, MasterItem[]> } | null = null;

  async function lookup(): Promise<NonNullable<typeof cache>> {
    if (cache && Date.now() - cache.at < LOOKUP_TTL_MS) return cache;
    const items = await master.all();
    const byId = new Map<number, MasterItem>();
    const byType = new Map<string, MasterItem[]>();
    for (const item of items) {
      byId.set(item.id, item);
      const list = byType.get(item.type) ?? [];
      list.push(item);
      byType.set(item.type, list);
    }
    cache = { at: Date.now(), byId, byType };
    return cache;
  }

  const invalidate = (): void => {
    cache = null;
  };

  return {
    invalidate,

    async name(id: number | null | undefined): Promise<string | null> {
      if (!id) return null;
      return (await lookup()).byId.get(id)?.nameTh ?? null;
    },

    async item(id: number | null | undefined): Promise<MasterItem | null> {
      if (!id) return null;
      return (await lookup()).byId.get(id) ?? null;
    },

    async names(): Promise<Map<number, MasterItem>> {
      return (await lookup()).byId;
    },

    async ofType(type: string): Promise<MasterItem[]> {
      return (await lookup()).byType.get(type) ?? [];
    },

    async options(type: string, filters: MasterFilters = {}): Promise<MasterOption[]> {
      let items = await this.ofType(type);
      if (filters.parentId) items = items.filter((item) => item.parentId === filters.parentId);
      if (filters.parentCode) items = items.filter((item) => item.parentCode === filters.parentCode);
      if (filters.codes?.length)
        items = items.filter((item) => item.code !== null && filters.codes!.includes(item.code));
      return items.map(toOption);
    },

    async byCode(type: string, code: string): Promise<MasterItem | null> {
      return (await this.ofType(type)).find((item) => item.code === code) ?? null;
    },

    list(def: MasterTypeDef, filters: MasterFilters, paging: Paging): Promise<Page<MasterItem>> {
      return pageOf(
        () => master.index(def.type, filters, paging),
        () => master.count(def.type, filters),
      );
    },

    async show(def: MasterTypeDef, id: number): Promise<MasterItem> {
      const item = await master.show(def.type, id);
      if (!item) throw notFound(def.label);
      return item;
    },

    async create(def: MasterTypeDef, input: MasterInput): Promise<MasterItem> {
      if (await master.findByName(def.type, input.nameTh)) {
        throw new AppError(`${def.label} "${input.nameTh}" มีอยู่ในระบบแล้ว`, 409, 'conflict');
      }
      const created = await master.create(def.type, input);
      invalidate();
      return created;
    },

    async update(def: MasterTypeDef, id: number, input: MasterInput): Promise<MasterItem> {
      const duplicate = await master.findByName(def.type, input.nameTh);
      if (duplicate && duplicate.id !== id) {
        throw new AppError(`${def.label} "${input.nameTh}" มีอยู่ในระบบแล้ว`, 409, 'conflict');
      }
      const updated = await master.update(def.type, id, input);
      if (!updated) throw notFound(def.label);
      invalidate();
      return updated;
    },

    async remove(def: MasterTypeDef, id: number): Promise<void> {
      if (!(await master.softDelete(def.type, id))) throw notFound(def.label);
      invalidate();
    },
  };
}

export type MasterService = ReturnType<typeof createMasterService>;

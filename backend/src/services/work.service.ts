import { withTransaction } from '../database';
import {
  WorkFilters,
  WorkMemberInput,
  WorkOwnerInput,
  WorkRepository,
} from '../repositories/work.repository';
import { Row } from '../types/database.types';
import { FileChange } from '../types/file.types';
import { Page, Paging } from '../types/pagination.types';
import { currentYearBE } from '../utils/dates';
import { notFound } from '../utils/errors';
import { pageOf } from '../utils/paging';
import { idOrNull, numberOr, textOrNull } from '../utils/rows';
import { FileService } from './file.service';
import { MasterService } from './master.service';

interface Deps {
  master: MasterService;
  files: FileService;
}

const ownerFromBody = (body: Row | undefined): WorkOwnerInput => ({
  userId: idOrNull(body?.userId),
  prefixId: idOrNull(body?.prefix ?? body?.prefixId),
  personnelTypeId: idOrNull(body?.personnelType ?? body?.personnelTypeId),
  name: idOrNull(body?.userId)
    ? null
    : textOrNull(body?.name ?? body?.leaderName ?? body?.authorName ?? body?.nameAuthor),
});

const membersFromBody = (list: unknown, role: 'member' | 'expert'): WorkMemberInput[] =>
  (Array.isArray(list) ? (list as Row[]) : []).map((m) => ({
    userId: idOrNull(m.userId),
    positionId: idOrNull(m.positionId),
    personnelTypeId: idOrNull(m.personnelType ?? m.personnelTypeId),
    name: idOrNull(m.userId) ? null : textOrNull(m.name),
    role,
  }));

// The list templates loop over `member` as objects ({ member: name }) and show "-" when it is empty.
const splitMembers = (value: unknown): string[] =>
  String(value ?? '')
    .split(' | ')
    .map((name) => name.trim())
    .filter(Boolean);

const memberList = (value: unknown): { member: string }[] | null => {
  const names = splitMembers(value);
  return names.length ? names.map((member) => ({ member })) : null;
};

const ref = (id: unknown, name: unknown, extra: Row = {}): Row => ({
  id: numberOr(id, 0),
  name: name ?? '',
  ...extra,
});

export function createWorkService(repo: WorkRepository, { master, files }: Deps) {
  const entityType = repo.type;
  const labels = { research: 'งานวิจัย', article: 'บทความ', textbook: 'หนังสือ/ตำรา' } as const;

  async function personRef(
    userId: unknown,
    name: unknown,
    prefixId: unknown,
    personnelTypeId: unknown,
  ): Promise<Row> {
    const personnelType = await master.item(idOrNull(personnelTypeId));
    return {
      user: ref(userId, name),
      prefix: ref(prefixId, await master.name(idOrNull(prefixId))),
      personnelType: ref(personnelTypeId, personnelType?.nameTh, { code: personnelType?.code ?? null }),
    };
  }

  function listRow(row: Row): Row {
    return {
      id: row.id,
      recordYear: row.recordYear ? String(row.recordYear) : '-',
      leader: row.ownerName || '-',
      author: row.ownerName || '-',
      ownerId: row.ownerUserId,
      member: memberList(row.member),
      memberNames: splitMembers(row.member).join(', '),
      name: row.name,
      dataType: row.dataType ?? '-',
      impactFactor: row.impactFactor ?? '-',
      articleType: row.articleType ?? '-',
      publisher: row.publisher ?? '',
      datePublish: row.datePublish,
      funding: row.fundingName ?? row.funding ?? '',
      budgetAmount: row.budgetAmount,
      dateCreated: row.dateCreated,
    };
  }

  return {
    type: repo.type,

    list(filters: WorkFilters, paging: Paging): Promise<Page<Row>> {
      return pageOf(
        async () => (await repo.index(filters, paging)).map(listRow),
        () => repo.count(filters),
      );
    },

    async show(id: number): Promise<Row> {
      const row = await repo.show(id);
      if (!row) throw notFound(labels[repo.type]);
      const [memberRows, fileRefs] = await Promise.all([repo.members(id), files.refsFor(entityType, id)]);
      const members = await Promise.all(
        memberRows
          .filter((m) => m.memberRole === 'member')
          .map(async (m) => ({
            user: ref(m.userId, m.personName),
            position: ref(m.positionId, m.positionName),
            personnelType: ref(m.personnelTypeId, m.personnelTypeName, {
              code: (await master.item(idOrNull(m.personnelTypeId)))?.code ?? null,
            }),
          })),
      );
      const experts = await Promise.all(
        memberRows
          .filter((m) => m.memberRole === 'expert')
          .map(async (m) => ({
            user: ref(m.userId, m.personName),
            position: ref(m.positionId, m.positionName),
            personnelType: ref(m.personnelTypeId, m.personnelTypeName, {
              code: (await master.item(idOrNull(m.personnelTypeId)))?.code ?? null,
            }),
          })),
      );
      const owner = await personRef(
        row.ownerUserId,
        row.ownerPersonName,
        row.ownerPrefixId,
        row.ownerPersonnelTypeId,
      );
      const impactFactor = ref(row.impactFactorId, row.impactFactor);
      const base: Row = {
        id: row.id,
        name: row.name,
        datePublish: row.datePublish,
        publisher: row.publisher ?? '',
        impactFactor,
        files: fileRefs,
        members,
        recordYear: row.recordYear,
        dateCreated: row.dateCreated,
        dateUpdated: row.dateUpdated,
      };
      if (repo.type === 'research') {
        return {
          ...base,
          leader: owner,
          contractNumber: row.contractNumber ?? '',
          dateContractStart: row.dateContractStart,
          dateContractEnd: row.dateContractEnd,
          funding: ref(row.fundingId, row.fundingName),
          budgetSponser: row.budgetSponser ?? '',
          budgetAmount: row.budgetAmount,
          humanEthicsCertificate: row.humanEthicsCertificate ?? '',
          weight: row.weight,
          cost: row.cost,
        };
      }
      if (repo.type === 'article') {
        return { ...base, author: owner, articleType: ref(row.articleTypeId, row.articleType) };
      }
      return { ...base, author: owner, experts, funding: row.funding ?? '' };
    },

    async create(body: Row, userId: number | null): Promise<number> {
      const owner = ownerFromBody((body.leader ?? body.author) as Row | undefined);
      const members = [
        ...membersFromBody(body.members, 'member'),
        ...(repo.type === 'textbook' ? membersFromBody(body.experts, 'expert') : []),
      ];
      const data: Row = { ...body, articleTypeId: body.articleType ?? body.articleTypeId };
      return withTransaction(async (tx) => {
        const id = await repo.create(data, owner, members, userId, tx);
        await files.applyChanges(entityType, id, body.files as FileChange[] | undefined, tx);
        return id;
      });
    },

    async update(id: number, body: Row): Promise<void> {
      const owner = ownerFromBody((body.leader ?? body.author) as Row | undefined);
      const members = [
        ...membersFromBody(body.members, 'member'),
        ...(repo.type === 'textbook' ? membersFromBody(body.experts, 'expert') : []),
      ];
      const data: Row = { ...body, articleTypeId: body.articleType ?? body.articleTypeId };
      const ok = await withTransaction(async (tx) => {
        const updated = await repo.update(id, data, owner, members, tx);
        if (updated) await files.applyChanges(entityType, id, body.files as FileChange[] | undefined, tx);
        return updated;
      });
      if (!ok) throw notFound(labels[repo.type]);
    },

    async remove(id: number): Promise<void> {
      await withTransaction(async (tx) => {
        if (!(await repo.softDelete(id, tx))) throw notFound(labels[repo.type]);
        await files.removeAllOf(entityType, id, tx);
      });
    },

    owners: () => repo.owners(),

    // Years that have data, plus the last few years so a fresh database still offers choices.
    async years(): Promise<{ id: string; name: string }[]> {
      const current = currentYearBE();
      const set = new Set<number>(await repo.years());
      for (let i = 0; i < 6; i += 1) set.add(current - i);
      return [...set].sort((a, b) => b - a).map((year) => ({ id: String(year), name: String(year) }));
    },
  };
}

export type WorkService = ReturnType<typeof createWorkService>;

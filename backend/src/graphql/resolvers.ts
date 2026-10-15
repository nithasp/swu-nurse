import { GraphQLError, GraphQLScalarType, Kind, ValueNode } from 'graphql';
import { config } from '../config';
import { ALL_MASTER_TYPES, MANAGED_MASTER_TYPES } from '../constants/masterTypes';
import {
  academicService,
  accountService,
  activityService,
  articleService,
  authService,
  dashboardService,
  masterService,
  personnelService,
  researchService,
  roleService,
  textbookService,
} from '../services';
import { windowOf } from '../services/dashboard.service';
import { AuthUser, SessionSource } from '../types/auth.types';
import { Row } from '../types/database.types';
import { Paging } from '../types/pagination.types';
import { YearType } from '../utils/dates';
import { AppError } from '../utils/errors';
import { numericCode } from '../utils/response';

export interface GraphQLContext {
  user: AuthUser | null;
  source: SessionSource;
}

function parseLiteral(ast: ValueNode): unknown {
  switch (ast.kind) {
    case Kind.STRING:
    case Kind.BOOLEAN:
      return ast.value;
    case Kind.INT:
    case Kind.FLOAT:
      return Number(ast.value);
    case Kind.OBJECT:
      return Object.fromEntries(ast.fields.map((field) => [field.name.value, parseLiteral(field.value)]));
    case Kind.LIST:
      return ast.values.map(parseLiteral);
    case Kind.NULL:
      return null;
    default:
      return undefined;
  }
}

export const JSONScalar = new GraphQLScalarType({
  name: 'JSON',
  description: 'Arbitrary JSON value',
  serialize: (value) => value,
  parseValue: (value) => value,
  parseLiteral,
});

const toGraphQLError = (err: unknown): GraphQLError => {
  if (err instanceof AppError) {
    return new GraphQLError(err.message, {
      extensions: { code: err.code, status: err.statusCode, responseCode: numericCode(err.code) },
    });
  }
  throw err;
};

const guard =
  <A, R>(fn: (ctx: GraphQLContext, args: A) => Promise<R>) =>
  async (_parent: unknown, args: A, ctx: GraphQLContext): Promise<R> => {
    try {
      return await fn(ctx, args);
    } catch (err) {
      throw toGraphQLError(err);
    }
  };

function requireUser(ctx: GraphQLContext): AuthUser {
  if (!ctx.user)
    throw new AppError('กรุณาเข้าสู่ระบบ (ส่ง header Authorization: Bearer <token>)', 401, 'no_token');
  return ctx.user;
}

async function requirePermission(ctx: GraphQLContext, ...codes: string[]): Promise<AuthUser> {
  const user = requireUser(ctx);
  const granted = await accountService.permissionCodes(user.userId);
  if (codes.length && !codes.some((code) => granted.has(code))) {
    throw new AppError('ไม่มีสิทธิ์เข้าถึงเมนูนี้', 403, 'forbidden');
  }
  return user;
}

function requireWritable(ctx: GraphQLContext): AuthUser {
  const user = requireUser(ctx);
  if (config.demo.readOnly && user.isDemo)
    throw new AppError('บัญชีสาธิตไม่สามารถแก้ไขข้อมูลได้', 403, 'read_only');
  return user;
}

const paging = (page?: { offset?: number | null; max?: number | null } | null): Paging => ({
  offset: Math.max(0, page?.offset ?? 0),
  max: page?.max === undefined || page?.max === null ? 10 : page.max < 0 ? null : page.max,
});

const managedDef = (type: string) => {
  const def = MANAGED_MASTER_TYPES.find((d) => d.type === type || d.path === type);
  if (!def) throw new AppError(`ประเภทข้อมูลพื้นฐาน ${type} ไม่สามารถแก้ไขได้`, 400, 'invalid_request');
  return def;
};

const yearTypeOf = (value: string | null | undefined, fallback: YearType): YearType =>
  value === 'calendar' || value === 'education' || value === 'budget' ? value : fallback;

interface PageArgs {
  page?: { offset?: number | null; max?: number | null } | null;
  keyword?: string | null;
}

const workQueries = (service: typeof researchService, code: string) => ({
  list: guard(async (ctx, args: PageArgs & { recordYears?: number[] | null; ownerIds?: number[] | null }) => {
    await requirePermission(ctx, code, 'DashboardResearch');
    const page = await service.list(
      {
        keyword: args.keyword ?? undefined,
        recordYears: args.recordYears ?? undefined,
        ownerIds: args.ownerIds ?? undefined,
      },
      paging(args.page),
    );
    return { items: page.items, total: page.total };
  }),
  show: guard(async (ctx, args: { id: number }) => {
    await requirePermission(ctx, code);
    return service.show(args.id);
  }),
});

const researchQ = workQueries(researchService, 'ResearchOverview');
const articleQ = workQueries(articleService, 'ResearchArticle');
const textbookQ = workQueries(textbookService, 'ResearchDocument');

export const resolvers = {
  JSON: JSONScalar,

  Query: {
    me: guard(async (ctx) => accountService.profile(requireUser(ctx).userId)),
    permissionMenu: guard(async (ctx) => accountService.permissionMenu(requireUser(ctx).userId)),

    roles: guard(async (ctx, args: PageArgs & { enabled?: boolean | null }) => {
      await requirePermission(ctx, 'PersonnelRoleManagement', 'PersonnelOverview');
      const page = await roleService.list(
        { keyword: args.keyword ?? undefined, enabled: args.enabled ?? undefined },
        paging(args.page),
      );
      return { roles: page.items, total: page.total };
    }),

    masterData: guard(
      async (
        ctx,
        args: { type: string; parentId?: number | null; parentCode?: string | null; keyword?: string | null },
      ) => {
        requireUser(ctx);
        const items = await masterService.ofType(args.type);
        const needle = args.keyword?.toLowerCase();
        return items.filter(
          (item) =>
            (!args.parentId || item.parentId === args.parentId) &&
            (!args.parentCode || item.parentCode === args.parentCode) &&
            (!needle ||
              item.nameTh.toLowerCase().includes(needle) ||
              item.nameEn?.toLowerCase().includes(needle)),
        );
      },
    ),

    masterDataTypes: guard(async (ctx) => {
      requireUser(ctx);
      return ALL_MASTER_TYPES;
    }),

    personnelList: guard(
      async (ctx, args: PageArgs & { agencyIds?: number[] | null; personnelStatusIds?: number[] | null }) => {
        requireUser(ctx);
        const page = await personnelService.list(
          {
            keyword: args.keyword ?? undefined,
            agencyIds: args.agencyIds ?? undefined,
            personnelStatusIds: args.personnelStatusIds ?? undefined,
          },
          paging(args.page),
        );
        return { personnels: page.items, total: page.total };
      },
    ),

    personnel: guard(async (ctx, args: { id: number }) => {
      await requirePermission(ctx, 'PersonnelOverview');
      return personnelService.detail(args.id);
    }),

    researches: researchQ.list,
    research: researchQ.show,
    articles: articleQ.list,
    article: articleQ.show,
    textbooks: textbookQ.list,
    textbook: textbookQ.show,

    academicServices: guard(
      async (ctx, args: PageArgs & { budgetSourceIds?: number[] | null; ownerIds?: number[] | null }) => {
        await requirePermission(ctx, 'AdministrationOverview', 'DashboardAdministrator');
        const page = await academicService.list(
          {
            keyword: args.keyword ?? undefined,
            budgetSourceIds: args.budgetSourceIds ?? undefined,
            ownerIds: args.ownerIds ?? undefined,
          },
          paging(args.page),
        );
        return { academicServices: page.items, total: page.total };
      },
    ),

    academicService: guard(async (ctx, args: { id: number }) => {
      await requirePermission(ctx, 'AdministrationOverview');
      return academicService.show(args.id);
    }),

    history: guard(
      async (ctx, args: PageArgs & { roleIds?: number[] | null; moduleCodes?: string[] | null }) => {
        await requirePermission(ctx, 'History');
        const page = await activityService.list(
          {
            keyword: args.keyword ?? undefined,
            roleIds: args.roleIds ?? undefined,
            moduleCodes: args.moduleCodes ?? undefined,
          },
          paging(args.page),
        );
        return { historyList: page.items, total: page.total };
      },
    ),

    dashboardPersonnelAgency: guard(async (ctx) => {
      await requirePermission(ctx, 'DashboardPersonnel');
      return dashboardService.personnelByAgency();
    }),
    dashboardPersonnelEducationLevel: guard(async (ctx) => {
      await requirePermission(ctx, 'DashboardPersonnel');
      return dashboardService.personnelByEducationLevel();
    }),
    dashboardPersonnelAcademicPosition: guard(async (ctx) => {
      await requirePermission(ctx, 'DashboardPersonnel');
      return dashboardService.personnelByAcademicPosition();
    }),
    dashboardResearchPercent: guard(
      async (ctx, args: { yearType?: string | null; year?: number | null; count?: number | null }) => {
        await requirePermission(ctx, 'DashboardResearch');
        return dashboardService.researchPercent(
          windowOf(yearTypeOf(args.yearType, 'calendar'), args.year, args.count ?? 3),
        );
      },
    ),
    dashboardResearchFunding: guard(
      async (ctx, args: { yearType?: string | null; year?: number | null; count?: number | null }) => {
        await requirePermission(ctx, 'DashboardResearch');
        return dashboardService.researchFunding(
          windowOf(yearTypeOf(args.yearType, 'budget'), args.year, args.count ?? 3),
        );
      },
    ),
    dashboardAcademicBudgetSource: guard(
      async (ctx, args: { year?: number | null; count?: number | null }) => {
        await requirePermission(ctx, 'DashboardAdministrator');
        return dashboardService.academicByBudgetSource(
          windowOf('budget', args.year, args.count ?? 3),
          'amount',
        );
      },
    ),
  },

  Mutation: {
    login: guard(async (ctx, args: { username: string; password: string }) =>
      authService.login(args.username, args.password, ctx.source),
    ),
    demoLogin: guard(async (ctx) => authService.demoLogin(ctx.source)),
    logout: guard(async (ctx) => {
      await authService.logout(requireUser(ctx).sessionId);
      return true;
    }),

    createMasterData: guard(async (ctx, args: { type: string; input: Row }) => {
      requireWritable(ctx);
      await requirePermission(ctx, 'Master');
      const def = managedDef(args.type);
      return masterService.create(def, {
        nameTh: String(args.input.nameTh ?? ''),
        nameEn: (args.input.nameEn as string | null) ?? undefined,
        amount: (args.input.amount as number | null) ?? undefined,
        parentCode: (args.input.parent as string | null) ?? undefined,
      });
    }),
    updateMasterData: guard(async (ctx, args: { type: string; id: number; input: Row }) => {
      requireWritable(ctx);
      await requirePermission(ctx, 'Master');
      const def = managedDef(args.type);
      return masterService.update(def, args.id, {
        nameTh: String(args.input.nameTh ?? ''),
        nameEn: (args.input.nameEn as string | null) ?? undefined,
        amount: (args.input.amount as number | null) ?? undefined,
        parentCode: (args.input.parent as string | null) ?? undefined,
      });
    }),
    deleteMasterData: guard(async (ctx, args: { type: string; id: number }) => {
      requireWritable(ctx);
      await requirePermission(ctx, 'Master');
      await masterService.remove(managedDef(args.type), args.id);
      return true;
    }),

    createRole: guard(
      async (
        ctx,
        args: { input: { name: string; enabled?: boolean | null; permissionIds?: number[] | null } },
      ) => {
        requireWritable(ctx);
        await requirePermission(ctx, 'PersonnelRoleManagement');
        return roleService.create({
          name: args.input.name,
          enabled: args.input.enabled ?? true,
          permissionIds: args.input.permissionIds ?? [],
        });
      },
    ),
    updateRole: guard(
      async (
        ctx,
        args: {
          id: number;
          input: { name: string; enabled?: boolean | null; permissionIds?: number[] | null };
        },
      ) => {
        requireWritable(ctx);
        await requirePermission(ctx, 'PersonnelRoleManagement');
        return roleService.update(args.id, {
          name: args.input.name,
          enabled: args.input.enabled ?? true,
          permissionIds: args.input.permissionIds ?? [],
        });
      },
    ),
    deleteRole: guard(async (ctx, args: { id: number }) => {
      requireWritable(ctx);
      await requirePermission(ctx, 'PersonnelRoleManagement');
      await roleService.remove(args.id);
      return true;
    }),

    createResearch: guard(async (ctx, args: { input: Row }) => {
      const user = requireWritable(ctx);
      await requirePermission(ctx, 'ResearchOverview');
      return researchService.create(args.input, user.userId);
    }),
    updateResearch: guard(async (ctx, args: { id: number; input: Row }) => {
      requireWritable(ctx);
      await requirePermission(ctx, 'ResearchOverview');
      await researchService.update(args.id, args.input);
      return true;
    }),
    deleteResearch: guard(async (ctx, args: { id: number }) => {
      requireWritable(ctx);
      await requirePermission(ctx, 'ResearchOverview');
      await researchService.remove(args.id);
      return true;
    }),

    createAcademicService: guard(async (ctx, args: { input: Row }) => {
      const user = requireWritable(ctx);
      await requirePermission(ctx, 'AdministrationOverview');
      return academicService.create(args.input, user.userId);
    }),
    updateAcademicService: guard(async (ctx, args: { id: number; input: Row }) => {
      requireWritable(ctx);
      await requirePermission(ctx, 'AdministrationOverview');
      await academicService.update(args.id, args.input);
      return true;
    }),
    deleteAcademicService: guard(async (ctx, args: { id: number }) => {
      requireWritable(ctx);
      await requirePermission(ctx, 'AdministrationOverview');
      await academicService.remove(args.id);
      return true;
    }),
  },
};

import { FileService } from '../services/file.service';
import { MasterService } from '../services/master.service';
import { ColumnSpec } from './subResource.types';

export type WorkType = 'research' | 'article' | 'textbook';

export interface WorkFilters {
  keyword?: string | undefined;
  recordYears?: number[] | undefined;
  ownerIds?: number[] | undefined;
  impactFactorIds?: number[] | undefined;
  articleTypeIds?: number[] | undefined;
  ids?: number[] | undefined;
  memberUserIds?: number[] | undefined;
}

export interface WorkOwnerInput {
  userId: number | null;
  prefixId: number | null;
  personnelTypeId: number | null;
  name: string | null;
}

export interface WorkMemberInput {
  userId: number | null;
  positionId: number | null;
  personnelTypeId: number | null;
  name: string | null;
  role: 'member' | 'expert';
}

export interface WorkConfig {
  table: string;
  type: WorkType;
  ownerPrefix: 'leader' | 'author';
  columns: ColumnSpec[];
}

// The list templates loop over `member` as objects and show "-" when the list is empty.
export interface WorkMemberName {
  member: string;
}

// Response keys the three work screens (research, article, textbook) each expect.
export interface WorkKeys {
  listKey: string;
  itemKey: string;
  ownerParam: string;
}

export interface WorkServiceDeps {
  master: MasterService;
  files: FileService;
}

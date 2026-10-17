import { SubResourceRepository } from '../repositories/subResource.repository';
import { UserRepository } from '../repositories/user.repository';
import { FileService } from '../services/file.service';
import { MasterService } from '../services/master.service';
import { Row } from './database.types';
import { MasterItem } from './master.types';

export type ColumnType = 'text' | 'int' | 'number' | 'bool' | 'timestamp' | 'date' | 'json' | 'id';

export interface ColumnSpec {
  field: string;
  column: string;
  type: ColumnType;
}

// Master-data rows keyed by id, so a decorator can name the lookup columns of a row.
export type SubResourceNames = Map<number, MasterItem>;

export interface SubResourceConfig {
  repo: SubResourceRepository;
  label: string;
  entityType: string | null;
  listKey: string;
  decorate: (row: Row, names: SubResourceNames) => Row;
}

export interface SubResourceServiceDeps {
  users: UserRepository;
  master: MasterService;
  files: FileService;
}

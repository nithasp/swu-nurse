export interface MasterSeed {
  nameTh: string;
  nameEn?: string;
  code?: string;
  amount?: number;
  parentCode?: string;
  extra?: Record<string, unknown>;
}

export interface SubdistrictSeed {
  name: string;
  zipcode: string;
}

export interface DistrictSeed {
  name: string;
  subdistricts: SubdistrictSeed[];
}

export interface ProvinceSeed {
  name: string;
  districts: DistrictSeed[];
}

export interface PersonSeed {
  firstname: string;
  lastname: string;
  firstnameEn: string;
  lastnameEn: string;
  gender: 'female' | 'male';
}

// Seeded master-data ids, keyed by seed code and grouped by master type.
export type SeedIds = Record<string, number>;
export type SeedMaster = Record<string, SeedIds>;

export interface SeededUser {
  id: number;
  firstname: string;
  lastname: string;
  gender: 'female' | 'male';
  academic: boolean;
  agencyCode: string;
  academicPositionCode: string;
  startedAt: Date;
  birth: Date;
}

export interface SeedUserInput {
  username: string;
  passwordHash: string;
  firstTimePass: boolean;
  isDemo: boolean;
  isSystem?: boolean;
  roleIds: number[];
  firstname: string;
  lastname: string;
  firstnameEn?: string;
  lastnameEn?: string;
  prefixId?: number | null;
  gender?: string;
}

export interface SeedEducation {
  level: string;
  cert: string;
  year: number;
}

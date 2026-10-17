export interface UserRecord {
  id: number;
  username: string;
  firstTimePass: boolean;
  enabled: boolean;
  isDemo: boolean;
  selectedRoleId: number | null;
  firstname: string;
  lastname: string;
}

export interface StoredUser extends UserRecord {
  passwordHash: string;
}

export interface NewUser {
  username: string;
  passwordHash: string;
  firstTimePass: boolean;
  enabled: boolean;
  isDemo?: boolean;
  roleIds: number[];
  selectedRoleId?: number | null;
}

export interface AccountChanges {
  username?: string;
  enabled?: boolean;
}

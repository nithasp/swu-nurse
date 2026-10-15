export interface AuthUser {
  userId: number;
  sessionId: string;
  isDemo: boolean;
}

export interface AccessTokenPayload {
  userId: number;
  sid: string;
  demo?: boolean;
}

export interface Profile {
  id: number;
  username: string;
  firstname: string;
  lastname: string;
  email: string;
  selectedRoleId: number;
  roleName: string;
  isDemo: boolean;
}

export interface RoleOption {
  id: number;
  name: string;
}

export interface LoginResult {
  token: string;
  profile: Profile;
  roles: RoleOption[];
  setFirstTimePass: boolean;
}

export interface SessionSource {
  ipAddress?: string | null;
  userAgent?: string | null;
}

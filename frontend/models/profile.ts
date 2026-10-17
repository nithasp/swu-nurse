// The signed-in user's profile as the account endpoints return it.
export interface ProfileInput {
   firstname?: string;
   lastname?: string;
   email?: string;
   selectedRoleId?: number;
   roleName?: string;
   isDemo?: boolean;
}

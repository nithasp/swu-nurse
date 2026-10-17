export interface LoginForm {
   username: string;
   password: string;
}

export interface RegisterForm extends LoginForm {
   confirmPassword: string;
   firstname: string;
   lastname: string;
}

// Sent with the one-time token issued before the first sign-in is finished.
export interface FirstPasswordForm {
   password: string;
   confirmPassword: string;
   tokenTemp: string;
}

export interface FirstRoleForm {
   roleId: number;
   tokenTemp: string;
}

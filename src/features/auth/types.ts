export type AuthRole = "CANDIDATE" | "RECRUITER";

export interface LoginFormData {
  email: string;
  password: string;
  role: AuthRole;
}

export interface RegisterFormData {
  fullName: string;
  email: string;
  password: string;
  role: AuthRole;
}

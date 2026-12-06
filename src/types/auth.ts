export type Role = "CANDIDATE" | "RECRUITER" | "ADMIN";

export interface User {
  id: number;
  email: string;
  fullName: string;
  role: Role;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

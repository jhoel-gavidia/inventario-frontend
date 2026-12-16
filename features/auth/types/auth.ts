import type { UserRole } from "@/features/users/types/user";

export interface LoginRequest {
  username: string;
  password: string;
}

export interface SessionUser {
  id: number;
  username: string;
  rol: UserRole;
  estado: boolean;
}

export interface ChangePasswordRequest {
  passwordActual: string;
  passwordNueva: string;
}

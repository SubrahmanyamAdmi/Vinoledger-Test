export type UserRole = 'Admin' | 'Owner' | 'User';

export function isUserRole(role: unknown): role is UserRole {
  return role === 'Admin' || role === 'Owner' || role === 'User';
}

export interface User {
  id: string;
  userId?: string;
  email: string;
  role: UserRole;
  name?: string;
  shopId?: string;
  contactNumber?: string;
  address?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

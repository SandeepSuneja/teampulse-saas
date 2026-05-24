export type UserRole = 'admin' | 'manager' | 'member';

export interface User {
  id: string;
  email: string;
  password: string;
  name: string;
  role: UserRole;
  avatar: string;
  department: string;
  joinedAt: string;
}

export interface AuthSession {
  userId: string;
  token: string;
  expiresAt: number;
}

export interface Organization {
  id: string;
  name: string;
  plan: 'starter' | 'professional' | 'enterprise';
  memberCount: number;
}

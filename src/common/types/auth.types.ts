export type Role = 'user' | 'staff';

export interface RequestUser {
  userId: string;
  email: string;
  role: Role;
}

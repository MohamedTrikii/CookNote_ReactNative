/**
 * Registered user account stored locally.
 */
export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

/**
 * Public user profile without sensitive credential fields.
 */
export type PublicUser = Omit<User, 'passwordHash'>;

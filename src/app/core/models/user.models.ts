export interface AuthorizedUser {
  id: number;
  fullName: string;
  email: string;
  role: 'ROLE_ADMIN' | 'ROLE_USER';
  active: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AuthorizedUserPayload {
  fullName: string;
  email: string;
  role: 'ROLE_ADMIN' | 'ROLE_USER';
  active: boolean;
}

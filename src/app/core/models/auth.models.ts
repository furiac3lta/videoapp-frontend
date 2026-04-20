export interface AuthRequest {
  email: string;
  password: string;
}

export interface GoogleAuthRequest {
  idToken: string;
}

export interface RegisterRequest extends AuthRequest {
  fullName: string;
}

export interface AuthResponse {
  accessToken: string;
  tokenType: string;
  userId: number;
  fullName: string;
  email: string;
  role: 'ROLE_ADMIN' | 'ROLE_USER';
}

export interface SessionUser {
  userId: number;
  fullName: string;
  email: string;
  role: 'ROLE_ADMIN' | 'ROLE_USER';
}

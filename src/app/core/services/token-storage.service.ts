import { Injectable } from '@angular/core';
import { AuthResponse, SessionUser } from '../models/auth.models';

const ACCESS_TOKEN_KEY = 'videoapp_access_token';
const SESSION_USER_KEY = 'videoapp_session_user';

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  saveSession(response: AuthResponse): void {
    const sessionUser: SessionUser = {
      userId: response.userId,
      fullName: response.fullName,
      email: response.email,
      role: response.role
    };

    localStorage.setItem(ACCESS_TOKEN_KEY, response.accessToken);
    localStorage.setItem(SESSION_USER_KEY, JSON.stringify(sessionUser));
  }

  clear(): void {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(SESSION_USER_KEY);
  }

  getToken(): string | null {
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  }

  getUser(): SessionUser | null {
    const raw = localStorage.getItem(SESSION_USER_KEY);
    return raw ? JSON.parse(raw) as SessionUser : null;
  }
}

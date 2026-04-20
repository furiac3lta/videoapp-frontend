import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { finalize, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthRequest, AuthResponse, GoogleAuthRequest, RegisterRequest, SessionUser } from '../models/auth.models';
import { LoadingService } from './loading.service';
import { TokenStorageService } from './token-storage.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly loadingService = inject(LoadingService);
  private readonly tokenStorageService = inject(TokenStorageService);

  private readonly sessionUserState = signal<SessionUser | null>(this.tokenStorageService.getUser());

  readonly currentUser = computed(() => this.sessionUserState());
  readonly isAuthenticated = computed(() => !!this.sessionUserState());
  readonly isAdmin = computed(() => this.sessionUserState()?.role === 'ROLE_ADMIN');

  login(payload: AuthRequest) {
    this.loadingService.show();
    return this.http.post<AuthResponse>(`${environment.apiBaseUrl}/auth/login`, payload).pipe(
      tap((response) => this.setSession(response)),
      finalize(() => this.loadingService.hide())
    );
  }

  register(payload: RegisterRequest) {
    this.loadingService.show();
    return this.http.post<AuthResponse>(`${environment.apiBaseUrl}/auth/register`, payload).pipe(
      tap((response) => this.setSession(response)),
      finalize(() => this.loadingService.hide())
    );
  }

  loginWithGoogle(payload: GoogleAuthRequest) {
    this.loadingService.show();
    return this.http.post<AuthResponse>(`${environment.apiBaseUrl}/auth/google`, payload).pipe(
      tap((response) => this.setSession(response)),
      finalize(() => this.loadingService.hide())
    );
  }

  startGoogleSso(): void {
    this.tokenStorageService.clear();
    window.location.href = `${environment.backendBaseUrl}/oauth2/authorization/google`;
  }

  acceptSsoSession(response: AuthResponse): void {
    this.setSession(response);
  }

  logout(): void {
    this.tokenStorageService.clear();
    this.sessionUserState.set(null);
  }

  getToken(): string | null {
    return this.tokenStorageService.getToken();
  }

  private setSession(response: AuthResponse): void {
    this.tokenStorageService.saveSession(response);
    this.sessionUserState.set(this.tokenStorageService.getUser());
  }
}

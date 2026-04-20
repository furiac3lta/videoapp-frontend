import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { finalize } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoadingService } from './loading.service';
import { AuthorizedUser, AuthorizedUserPayload } from '../models/user.models';

@Injectable({ providedIn: 'root' })
export class UserAdminService {
  private readonly http = inject(HttpClient);
  private readonly loadingService = inject(LoadingService);

  getUsers() {
    this.loadingService.show();
    return this.http.get<AuthorizedUser[]>(`${environment.apiBaseUrl}/users`)
      .pipe(finalize(() => this.loadingService.hide()));
  }

  create(payload: AuthorizedUserPayload) {
    this.loadingService.show();
    return this.http.post<AuthorizedUser>(`${environment.apiBaseUrl}/users`, payload)
      .pipe(finalize(() => this.loadingService.hide()));
  }

  updateStatus(id: number, active: boolean) {
    this.loadingService.show();
    return this.http.put<AuthorizedUser>(`${environment.apiBaseUrl}/users/${id}/status`, { active })
      .pipe(finalize(() => this.loadingService.hide()));
  }
}

import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { finalize } from 'rxjs';
import { environment } from '../../../environments/environment';
import { PagedResponse, Video, VideoPayload } from '../models/video.models';
import { LoadingService } from './loading.service';

@Injectable({ providedIn: 'root' })
export class VideoService {
  private readonly http = inject(HttpClient);
  private readonly loadingService = inject(LoadingService);

  getVideos(page = 0, size = 9) {
    this.loadingService.show();
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PagedResponse<Video>>(`${environment.apiBaseUrl}/videos`, { params })
      .pipe(finalize(() => this.loadingService.hide()));
  }

  searchByTitle(title: string, page = 0, size = 9) {
    this.loadingService.show();
    const params = new HttpParams().set('title', title).set('page', page).set('size', size);
    return this.http.get<PagedResponse<Video>>(`${environment.apiBaseUrl}/videos/search`, { params })
      .pipe(finalize(() => this.loadingService.hide()));
  }

  getByCategory(category: string, page = 0, size = 9) {
    this.loadingService.show();
    const params = new HttpParams().set('page', page).set('size', size);
    return this.http.get<PagedResponse<Video>>(`${environment.apiBaseUrl}/videos/category/${category}`, { params })
      .pipe(finalize(() => this.loadingService.hide()));
  }

  getById(id: number) {
    this.loadingService.show();
    return this.http.get<Video>(`${environment.apiBaseUrl}/videos/${id}`)
      .pipe(finalize(() => this.loadingService.hide()));
  }

  create(payload: VideoPayload) {
    this.loadingService.show();
    return this.http.post<Video>(`${environment.apiBaseUrl}/videos`, payload)
      .pipe(finalize(() => this.loadingService.hide()));
  }

  update(id: number, payload: VideoPayload) {
    this.loadingService.show();
    return this.http.put<Video>(`${environment.apiBaseUrl}/videos/${id}`, payload)
      .pipe(finalize(() => this.loadingService.hide()));
  }

  delete(id: number) {
    this.loadingService.show();
    return this.http.delete<void>(`${environment.apiBaseUrl}/videos/${id}`)
      .pipe(finalize(() => this.loadingService.hide()));
  }
}

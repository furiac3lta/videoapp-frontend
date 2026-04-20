import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { finalize } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Course, CoursePayload, DriveFolderImportPayload, DriveFolderImportResponse } from '../models/course.models';
import { PagedResponse, Video } from '../models/video.models';
import { LoadingService } from './loading.service';

@Injectable({ providedIn: 'root' })
export class CourseService {
  private readonly http = inject(HttpClient);
  private readonly loadingService = inject(LoadingService);

  getCourses() {
    this.loadingService.show();
    return this.http.get<Course[]>(`${environment.apiBaseUrl}/courses`)
      .pipe(finalize(() => this.loadingService.hide()));
  }

  create(payload: CoursePayload) {
    this.loadingService.show();
    return this.http.post<Course>(`${environment.apiBaseUrl}/courses`, payload)
      .pipe(finalize(() => this.loadingService.hide()));
  }

  update(id: number, payload: CoursePayload) {
    this.loadingService.show();
    return this.http.put<Course>(`${environment.apiBaseUrl}/courses/${id}`, payload)
      .pipe(finalize(() => this.loadingService.hide()));
  }

  updateStatus(id: number, active: boolean) {
    this.loadingService.show();
    return this.http.put<Course>(`${environment.apiBaseUrl}/courses/${id}/status`, { active })
      .pipe(finalize(() => this.loadingService.hide()));
  }

  importFolder(courseId: number, payload: DriveFolderImportPayload) {
    this.loadingService.show();
    return this.http.post<DriveFolderImportResponse>(`${environment.apiBaseUrl}/courses/${courseId}/import-drive-folder`, payload)
      .pipe(finalize(() => this.loadingService.hide()));
  }

  createFromFolder(payload: DriveFolderImportPayload) {
    this.loadingService.show();
    return this.http.post<DriveFolderImportResponse>(`${environment.apiBaseUrl}/courses/import-drive-folder`, payload)
      .pipe(finalize(() => this.loadingService.hide()));
  }

  getCourseVideos(courseId: number, page = 0, size = 9) {
    this.loadingService.show();
    return this.http.get<PagedResponse<Video>>(`${environment.apiBaseUrl}/courses/${courseId}/videos`, {
      params: { page, size }
    }).pipe(finalize(() => this.loadingService.hide()));
  }
}

import { DatePipe } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { Course } from '../../../../core/models/course.models';
import { CourseService } from '../../../../core/services/course.service';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { ApiErrorComponent } from '../../../../shared/components/api-error/api-error.component';
import { FeedbackService } from '../../../../core/services/feedback.service';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [RouterLink, DatePipe, EmptyStateComponent, ApiErrorComponent],
  template: `
    <section class="hero">
      <div>
        <span class="eyebrow">Biblioteca</span>
        <h1>Explorá tus cursos desde un solo lugar</h1>
        <p>Entrá a cada curso para ver sus videos, reproducirlos y seguir el contenido sin perderte entre archivos sueltos.</p>
      </div>

      @if (authService.isAdmin()) {
        <a routerLink="/admin" class="btn btn-primary">Abrir panel admin</a>
      }
    </section>

    <app-api-error [message]="errorMessage()"></app-api-error>

    @if (courses().length) {
      <section class="course-grid">
        @for (course of courses(); track course.id) {
          <article class="course-card">
            @if (course.coverThumbnailUrl && !isCoverBroken(course.id)) {
              <img [src]="course.coverThumbnailUrl" [alt]="course.name" class="course-card__image" (error)="markCoverBroken(course.id)">
            } @else {
              <div class="course-card__image course-card__image--fallback">
                <span>Colección</span>
                <strong>{{ course.name }}</strong>
                <small>{{ course.videoCount }} videos disponibles</small>
              </div>
            }

            <div class="course-card__content">
              <div class="video-card__meta">
                <span class="chip">{{ course.videoCount }} videos</span>
                <span class="chip">Activo</span>
              </div>

              <h3>{{ course.name }}</h3>
              <p>{{ course.description }}</p>

              <footer class="video-card__footer">
                <small>Actualizado {{ course.updatedAt | date:'mediumDate' }}</small>
                <a class="btn btn-secondary" [routerLink]="['/courses', course.id]">Abrir curso</a>
              </footer>
            </div>
          </article>
        }
      </section>
    } @else {
      <app-empty-state title="Todavía no hay cursos disponibles" description="Cuando cargues carpetas o videos en un curso, van a aparecer acá."></app-empty-state>
    }
  `
})
export class HomePageComponent {
  readonly authService = inject(AuthService);
  private readonly courseService = inject(CourseService);
  private readonly feedbackService = inject(FeedbackService);

  readonly courses = signal<Course[]>([]);
  readonly errorMessage = signal('');
  readonly brokenCoverIds = signal<number[]>([]);

  constructor() {
    this.loadCourses();
  }

  private loadCourses(): void {
    this.errorMessage.set('');
    this.courseService.getCourses().subscribe({
      next: (courses) => {
        this.brokenCoverIds.set([]);
        this.courses.set(courses.filter((course) => course.isActive));
      },
      error: (error) => {
        const message = error.error?.message ?? 'No se pudieron cargar los cursos.';
        this.courses.set([]);
        this.errorMessage.set(message);
        this.feedbackService.error('No se pudo cargar la biblioteca', message);
      }
    });
  }

  isCoverBroken(courseId: number): boolean {
    return this.brokenCoverIds().includes(courseId);
  }

  markCoverBroken(courseId: number): void {
    if (this.brokenCoverIds().includes(courseId)) {
      return;
    }

    this.brokenCoverIds.set([...this.brokenCoverIds(), courseId]);
  }
}

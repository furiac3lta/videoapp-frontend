import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CourseService } from '../../../../core/services/course.service';
import { Video } from '../../../../core/models/video.models';
import { VideoCardComponent } from '../../components/video-card/video-card.component';
import { EmptyStateComponent } from '../../../../shared/components/empty-state/empty-state.component';
import { ApiErrorComponent } from '../../../../shared/components/api-error/api-error.component';
import { FeedbackService } from '../../../../core/services/feedback.service';
import { Course } from '../../../../core/models/course.models';
import { AuthService } from '../../../../core/services/auth.service';

@Component({
  selector: 'app-course-detail-page',
  standalone: true,
  imports: [RouterLink, VideoCardComponent, EmptyStateComponent, ApiErrorComponent],
  template: `
    <section class="hero">
      <div>
        <a routerLink="/videos" class="detail-back">Volver a cursos</a>
        <h1>{{ courseName() }}</h1>
        <p>{{ courseDescription() }}</p>
        <p class="course-detail__hint">Tocá cualquier video para abrir el reproductor.</p>
      </div>

      <div class="hero__stats">
        <span class="chip">{{ totalVideos() }} videos</span>
        @if (authService.isAdmin()) {
          <span class="chip" [class.chip--muted]="!courseActive()">{{ courseActive() ? 'Activo' : 'Inactivo' }}</span>
        }
      </div>
    </section>

    <app-api-error [message]="errorMessage()"></app-api-error>

    @if (videos().length) {
      <section class="video-grid">
        @for (video of videos(); track video.id; let index = $index) {
          <app-video-card [video]="video" [showStatus]="authService.isAdmin()" [displayIndex]="currentPage() * 9 + index"></app-video-card>
        }
      </section>

      <footer class="pagination">
        <button class="btn btn-secondary" type="button" [disabled]="currentPage() === 0" (click)="changePage(-1)">
          Anterior
        </button>
        <span>Página {{ currentPage() + 1 }} de {{ totalPages() }}</span>
        <button class="btn btn-secondary" type="button" [disabled]="currentPage() + 1 >= totalPages()" (click)="changePage(1)">
          Siguiente
        </button>
      </footer>
    } @else {
      <app-empty-state title="Este curso todavía no tiene videos visibles" description="Cuando cargues o actives videos para este curso, van a aparecer acá."></app-empty-state>
    }
  `
})
export class CourseDetailPageComponent {
  readonly authService = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly courseService = inject(CourseService);
  private readonly feedbackService = inject(FeedbackService);

  readonly videos = signal<Video[]>([]);
  readonly currentPage = signal(0);
  readonly totalPages = signal(1);
  readonly totalVideos = signal(0);
  readonly errorMessage = signal('');
  readonly courseName = signal('Curso');
  readonly courseDescription = signal('Contenido del curso seleccionado.');
  readonly courseActive = signal(true);

  private readonly courseId = Number(this.route.snapshot.paramMap.get('id'));

  constructor() {
    this.loadCourseMeta();
    this.loadVideos();
  }

  changePage(delta: number): void {
    this.currentPage.set(this.currentPage() + delta);
    this.loadVideos();
  }

  private loadCourseMeta(): void {
    this.courseService.getCourses().subscribe({
      next: (courses) => {
        const course = courses.find((item) => item.id === this.courseId);
        if (!course) {
          return;
        }

        this.applyCourse(course);
      }
    });
  }

  private loadVideos(): void {
    this.errorMessage.set('');
    this.courseService.getCourseVideos(this.courseId, this.currentPage()).subscribe({
      next: (response) => {
        this.videos.set(response.content);
        this.totalPages.set(Math.max(response.totalPages, 1));
        this.totalVideos.set(response.totalElements);

        if (response.content.length) {
          this.courseName.set(response.content[0].courseName);
        }
      },
      error: (error) => {
        const message = error.error?.message ?? 'No se pudieron cargar los videos del curso.';
        this.videos.set([]);
        this.errorMessage.set(message);
        this.feedbackService.error('No se pudo cargar el curso', message);
      }
    });
  }

  private applyCourse(course: Course): void {
    this.courseName.set(course.name);
    this.courseDescription.set(course.description);
    this.courseActive.set(course.isActive);
    this.totalVideos.set(course.videoCount);
  }
}

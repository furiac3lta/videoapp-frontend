import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { VideoService } from '../../../../core/services/video.service';
import { Video } from '../../../../core/models/video.models';
import { SafeResourceUrlPipe } from '../../../../shared/pipes/safe-resource-url.pipe';
import { ApiErrorComponent } from '../../../../shared/components/api-error/api-error.component';
import { toGoogleDriveEmbedUrl } from '../../../../core/utils/google-drive.util';
import { FeedbackService } from '../../../../core/services/feedback.service';
import { toDisplayVideoTitle } from '../../../../core/utils/video-title.util';

@Component({
  selector: 'app-video-detail-page',
  standalone: true,
  imports: [RouterLink, DatePipe, SafeResourceUrlPipe, ApiErrorComponent],
  template: `
    @if (video()) {
      <section class="video-detail-page">
        <header class="video-detail-hero">
          <a [routerLink]="backLink()" class="detail-back">Volver al curso</a>

          <div class="detail-sidebar__chips">
            <span class="chip">{{ video()!.courseName }}</span>
            <span class="chip">{{ video()!.category }}</span>
            <span class="chip" [class.chip--muted]="!video()!.isActive">
              {{ video()!.isActive ? 'Activo' : 'Inactivo' }}
            </span>
          </div>

          <h1 class="detail-title">{{ displayTitle() }}</h1>
          <p class="detail-description">{{ video()!.description }}</p>
        </header>

        <section class="detail-layout">
          <article class="detail-player">
            <div class="detail-player__frame">
              <iframe
                [src]="embedUrl() | safeResourceUrl"
                title="Reproductor de video de Google Drive"
                allow="autoplay"
                allowfullscreen>
              </iframe>
            </div>

            <div class="detail-player__actions">
              <div class="detail-player__summary">
                <span class="eyebrow">Reproduciendo</span>
                <p>Si Google Drive te pide acceso, iniciá sesión con la cuenta que tenga permiso sobre el archivo.</p>
              </div>

              <a class="btn btn-secondary" [href]="video()!.googleDriveUrl" target="_blank" rel="noreferrer">
                Abrir en Drive
              </a>
            </div>
          </article>

          <aside class="detail-sidebar">
            <div class="detail-highlights">
              <article class="detail-highlight">
                <span>Curso</span>
                <strong>{{ video()!.courseName }}</strong>
              </article>
              <article class="detail-highlight">
                <span>Formato</span>
                <strong>Google Drive embebido</strong>
              </article>
              <article class="detail-highlight">
                <span>Acceso</span>
                <strong>{{ video()!.isActive ? 'Disponible' : 'No visible' }}</strong>
              </article>
            </div>

            <dl class="detail-meta">
              <div>
                <dt>Estado</dt>
                <dd>{{ video()!.isActive ? 'Activo' : 'Inactivo' }}</dd>
              </div>
              <div>
                <dt>Creado</dt>
                <dd>{{ video()!.createdAt | date:'medium' }}</dd>
              </div>
              <div>
                <dt>Actualizado</dt>
                <dd>{{ video()!.updatedAt | date:'medium' }}</dd>
              </div>
            </dl>
          </aside>
        </section>
      </section>
    }

    <app-api-error [message]="errorMessage()"></app-api-error>
  `
})
export class VideoDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly videoService = inject(VideoService);
  private readonly feedbackService = inject(FeedbackService);

  readonly video = signal<Video | null>(null);
  readonly embedUrl = signal('');
  readonly errorMessage = signal('');
  readonly backLink = signal('/videos');
  readonly displayTitle = signal('Video 01');

  constructor() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.videoService.getById(id).subscribe({
      next: (video) => {
        this.video.set(video);
        this.embedUrl.set(video.embedUrl || toGoogleDriveEmbedUrl(video.googleDriveUrl));
        this.backLink.set(video.courseId ? `/courses/${video.courseId}` : '/videos');
        this.displayTitle.set(toDisplayVideoTitle(video.title));
      },
      error: (error) => {
        const message = error.error?.message ?? 'No se pudo cargar el detalle del video.';
        this.errorMessage.set(message);
        this.feedbackService.error('Video no disponible', 'Puede estar inactivo, pertenecer a un curso inactivo o faltarte permiso en Google Drive.');
      }
    });
  }
}

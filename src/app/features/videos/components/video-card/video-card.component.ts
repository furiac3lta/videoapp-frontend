import { Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { Video } from '../../../../core/models/video.models';
import { toGoogleDriveThumbnailUrl } from '../../../../core/utils/google-drive.util';
import { toDisplayVideoTitle } from '../../../../core/utils/video-title.util';

@Component({
  selector: 'app-video-card',
  standalone: true,
  imports: [RouterLink, DatePipe],
  template: `
    <article class="video-card">
      <a class="video-card__link" [routerLink]="['/videos', video().id]" [attr.aria-label]="'Abrir video ' + displayTitle()">
        <div class="video-card__media">
          @if (previewImageUrl() && !imageFailed()) {
            <img
              [src]="previewImageUrl()"
              [alt]="displayTitle()"
              class="video-card__image"
              (error)="onImageError()"
            >
          } @else {
            <div class="video-card__image video-card__image--fallback">
              <span>{{ video().courseName }}</span>
              <strong>{{ displayTitle() }}</strong>
            </div>
          }

          <span class="video-card__play" aria-hidden="true">
            <span class="video-card__play-icon"></span>
          </span>

          <div class="video-card__media-caption">
            <span>{{ video().category || video().courseName }}</span>
          </div>

          @if (showStatus()) {
            <span class="video-card__status" [class.video-card__status--inactive]="!video().isActive">
              {{ video().isActive ? 'Activo' : 'Inactivo' }}
            </span>
          }
        </div>

        <div class="video-card__content">
          <h3 class="video-card__title">{{ displayTitle() }}</h3>
          <p class="video-card__description">{{ video().description }}</p>
          <footer class="video-card__footer">
            <small>Actualizado {{ video().updatedAt | date:'mediumDate' }}</small>
            <span class="video-card__cta">Ver video</span>
          </footer>
        </div>
      </a>
    </article>
  `
})
export class VideoCardComponent {
  readonly video = input.required<Video>();
  readonly showStatus = input(false);
  readonly displayIndex = input<number | null>(null);
  readonly imageFailed = signal(false);
  readonly displayTitle = computed(() => toDisplayVideoTitle(this.video().title, this.displayIndex() ?? undefined));
  readonly previewImageUrl = computed(() => {
    const video = this.video();
    return video.thumbnailUrl?.trim() || toGoogleDriveThumbnailUrl(video.googleDriveUrl);
  });

  onImageError(): void {
    this.imageFailed.set(true);
  }
}

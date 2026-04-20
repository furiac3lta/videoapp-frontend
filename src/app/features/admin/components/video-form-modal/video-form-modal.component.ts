import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Video, VideoPayload } from '../../../../core/models/video.models';
import { Course } from '../../../../core/models/course.models';

@Component({
  selector: 'app-video-form-modal',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="modal-backdrop" (click)="cancel()">
      <div class="modal-card" (click)="$event.stopPropagation()">
        <header class="modal-header">
          <h2>{{ mode === 'create' ? 'Crear video' : 'Editar video' }}</h2>
          <button type="button" class="icon-button" (click)="cancel()">X</button>
        </header>

        <form class="form-grid" [formGroup]="form" (ngSubmit)="submit()">
          <label class="field">
            <span>Título</span>
            <input formControlName="title" type="text">
          </label>

          <label class="field">
            <span>Descripción</span>
            <textarea formControlName="description" rows="4"></textarea>
          </label>

          <label class="field">
            <span>URL de Google Drive</span>
            <input formControlName="googleDriveUrl" type="url">
          </label>

          <label class="field">
            <span>URL de miniatura</span>
            <input formControlName="thumbnailUrl" type="url">
          </label>

          <label class="field">
            <span>Categoría</span>
            <input formControlName="category" type="text">
          </label>

          <label class="field">
            <span>Curso</span>
            <select formControlName="courseId">
              <option [ngValue]="null" disabled>Seleccionar curso</option>
              @for (course of courses; track course.id) {
                <option [ngValue]="course.id">{{ course.name }}</option>
              }
            </select>
          </label>

          <label class="field">
            <span>Estado</span>
            <select formControlName="isActive">
              <option [ngValue]="true">Activo</option>
              <option [ngValue]="false">Inactivo</option>
            </select>
            <small class="field-hint">
              Los videos activos son visibles para usuarios normales. Los inactivos solo para admin.
            </small>
          </label>

          <div class="modal-actions">
            <button class="btn btn-secondary" type="button" (click)="cancel()">Cancelar</button>
            <button class="btn btn-primary" type="submit">{{ mode === 'create' ? 'Crear' : 'Guardar cambios' }}</button>
          </div>
        </form>
      </div>
    </div>
  `
})
export class VideoFormModalComponent {
  private readonly fb = inject(FormBuilder);

  @Input({ required: true }) mode: 'create' | 'edit' = 'create';
  @Input({ required: true }) courses: Course[] = [];
  @Input() set video(value: Video | null) {
    if (!value) {
      this.form.reset({
        title: '',
        description: '',
        googleDriveUrl: '',
        thumbnailUrl: '',
        category: '',
        courseId: null,
        isActive: true
      });
      return;
    }

    this.form.patchValue({
      title: value.title,
      description: value.description,
      googleDriveUrl: value.googleDriveUrl,
      thumbnailUrl: value.thumbnailUrl,
      category: value.category,
      courseId: value.courseId,
      isActive: value.isActive
    });
  }

  @Output() readonly saved = new EventEmitter<VideoPayload>();
  @Output() readonly closed = new EventEmitter<void>();

  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(160)]],
    description: ['', [Validators.required, Validators.maxLength(1000)]],
    googleDriveUrl: ['', [Validators.required]],
    thumbnailUrl: ['', [Validators.required]],
    category: ['', [Validators.required, Validators.maxLength(80)]],
    courseId: [null as number | null, [Validators.required]],
    isActive: [true]
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.saved.emit({
      title: value.title,
      description: value.description,
      googleDriveUrl: value.googleDriveUrl,
      thumbnailUrl: value.thumbnailUrl,
      category: value.category,
      courseId: value.courseId as number,
      isActive: value.isActive
    });
  }

  cancel(): void {
    this.closed.emit();
  }
}

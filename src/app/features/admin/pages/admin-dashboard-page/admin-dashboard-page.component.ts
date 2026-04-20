import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { VideoService } from '../../../../core/services/video.service';
import { Video, VideoPayload } from '../../../../core/models/video.models';
import { VideoFormModalComponent } from '../../components/video-form-modal/video-form-modal.component';
import { ApiErrorComponent } from '../../../../shared/components/api-error/api-error.component';
import { CourseService } from '../../../../core/services/course.service';
import { Course, CoursePayload, DriveFolderImportPayload } from '../../../../core/models/course.models';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { UserAdminService } from '../../../../core/services/user-admin.service';
import { AuthorizedUser, AuthorizedUserPayload } from '../../../../core/models/user.models';
import { FeedbackService } from '../../../../core/services/feedback.service';
import { environment } from '../../../../../environments/environment';

@Component({
  selector: 'app-admin-dashboard-page',
  standalone: true,
  imports: [DatePipe, ReactiveFormsModule, VideoFormModalComponent, ApiErrorComponent],
  template: `
    <section class="admin-header">
      <div>
        <span class="eyebrow">Administración</span>
        <h1>Gestioná cursos y videos</h1>
        <p>Importá carpetas de Google Drive y administrá qué contenido queda visible para los usuarios.</p>
      </div>
      <button class="btn btn-primary" type="button" (click)="openCreateModal()">Nuevo video</button>
    </section>

    <section class="admin-grid">
      <article class="admin-card">
        <div class="section-heading">
          <div>
            <h2>{{ editingCourseId() ? 'Editar curso' : 'Crear curso manualmente' }}</h2>
            <p>{{ editingCourseId() ? 'Actualizá el nombre, la descripción y la carpeta del curso.' : 'Creá un curso manualmente y después sumale videos o una carpeta.' }}</p>
          </div>
          @if (editingCourseId()) {
            <button class="btn btn-secondary" type="button" (click)="cancelCourseEditing()">Cancelar</button>
          }
        </div>
        <form class="form-grid" [formGroup]="courseForm" (ngSubmit)="saveCourse()">
          <label class="field">
            <span>Nombre</span>
            <input formControlName="name" type="text" placeholder="Java Mastery">
          </label>
          <label class="field">
            <span>Descripción</span>
            <textarea formControlName="description" rows="3" placeholder="Descripción del curso"></textarea>
          </label>
          <label class="field">
            <span>URL de carpeta opcional</span>
            <input formControlName="googleDriveFolderUrl" type="url" placeholder="https://drive.google.com/drive/folders/...">
          </label>
          <button class="btn btn-primary" type="submit">{{ editingCourseId() ? 'Guardar cambios' : 'Crear curso' }}</button>
        </form>
      </article>

      <article class="admin-card">
        <h2>Agregar carpeta de Google Drive</h2>
        <div class="section-heading">
          <p>Antes de importar, conectá tu cuenta de Google Drive de admin para que el backend pueda leer la carpeta.</p>
          <button class="btn btn-secondary" type="button" (click)="connectGoogleDrive()">
            Conectar Google Drive
          </button>
        </div>
        <form class="form-grid" [formGroup]="importForm" (ngSubmit)="importFolder()">
          <label class="field">
            <span>Destino de la importación</span>
            <select formControlName="targetMode">
              <option value="new">Crear curso nuevo</option>
              <option value="existing">Agregar a un curso existente</option>
            </select>
          </label>
          <label class="field">
            <span>URL de carpeta de Google Drive</span>
            <input formControlName="folderUrl" type="text" placeholder="Pegá el link o solo el ID de la carpeta">
          </label>
          @if (importForm.controls.targetMode.value === 'new') {
            <label class="field">
              <span>Nombre del curso</span>
              <input formControlName="courseName" type="text" placeholder="Opcional, si querés sobrescribir el nombre de la carpeta">
            </label>
            <p class="field-hint">Se crea un curso nuevo. Si no indicás nombre, se usa el nombre real de la carpeta.</p>
          } @else {
            <label class="field">
              <span>Curso destino</span>
              <select formControlName="courseId">
                <option value="">Seleccioná un curso</option>
                @for (course of courses(); track course.id) {
                  <option [value]="course.id">{{ course.name }}</option>
                }
              </select>
            </label>
            <p class="field-hint">Los videos de esa carpeta se agregan al curso seleccionado sin crear uno nuevo.</p>
          }
          <button class="btn btn-primary" type="submit">Importar carpeta</button>
        </form>
      </article>
    </section>

    <app-api-error [message]="errorMessage()"></app-api-error>

    <section class="admin-card admin-courses">
      <div class="section-heading">
        <div>
          <span class="eyebrow">Acceso Google</span>
          <h2>Correos autorizados</h2>
          <p>Agregá los Gmail que pueden iniciar sesión. Si el correo no está en esta lista y activo, Google lo deja identificarse pero IrmaosVideo bloquea el acceso.</p>
        </div>
      </div>
      <form class="form-grid" [formGroup]="userForm" (ngSubmit)="createUser()">
        <label class="field">
          <span>Nombre completo</span>
          <input formControlName="fullName" type="text" placeholder="Juan Pérez">
        </label>
        <label class="field">
          <span>Email de Google</span>
          <input formControlName="email" type="email" placeholder="juan@gmail.com">
          @if (userForm.controls.email.touched && userForm.controls.email.invalid) {
            <small>Ingresá un email válido.</small>
          }
        </label>
        <label class="field">
          <span>Rol</span>
          <select formControlName="role">
            <option value="ROLE_USER">Usuario</option>
            <option value="ROLE_ADMIN">Administrador</option>
          </select>
        </label>
        <button class="btn btn-primary" type="submit">Agregar usuario</button>
      </form>

      <div class="course-list">
        @for (user of users(); track user.id) {
          <article class="course-chip-card">
            <strong>{{ user.fullName }}</strong>
            <span>{{ user.email }} · {{ user.role === 'ROLE_ADMIN' ? 'Administrador' : 'Usuario' }}</span>
            <div class="table-actions">
              <span class="status-badge" [class.status-badge--inactive]="!user.active">
                {{ user.active ? 'Activo' : 'Inactivo' }}
              </span>
              <button class="btn btn-secondary" type="button" (click)="toggleUserStatus(user)">
                {{ user.active ? 'Desactivar' : 'Activar' }}
              </button>
            </div>
          </article>
        }
      </div>
    </section>

    <section class="admin-card admin-courses">
      <h2>Cursos</h2>
      <div class="course-list">
        @for (course of courses(); track course.id) {
          <article class="course-chip-card">
            <strong>{{ course.name }}</strong>
            <span>{{ course.description }}</span>
            <div class="table-actions">
              <span class="status-badge" [class.status-badge--inactive]="!course.isActive">
                {{ course.isActive ? 'Activo' : 'Inactivo' }}
              </span>
              <button class="btn btn-secondary" type="button" (click)="startCourseEditing(course)">
                Editar
              </button>
              <button class="btn btn-secondary" type="button" (click)="toggleCourseStatus(course)">
                {{ course.isActive ? 'Desactivar' : 'Activar' }}
              </button>
            </div>
          </article>
        }
      </div>
    </section>

    <section class="admin-table-wrap">
      <table class="admin-table">
        <thead>
          <tr>
            <th>Título</th>
            <th>Curso</th>
            <th>Categoría</th>
            <th>Estado</th>
            <th>Actualizado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          @for (video of videos(); track video.id) {
            <tr>
              <td>{{ video.title }}</td>
              <td>{{ video.courseName }}</td>
              <td>{{ video.category }}</td>
              <td>
                <span class="status-badge" [class.status-badge--inactive]="!video.isActive">
                  {{ video.isActive ? 'Activo' : 'Inactivo' }}
                </span>
              </td>
              <td>{{ video.updatedAt | date:'short' }}</td>
              <td class="table-actions">
                <button class="btn btn-secondary" type="button" (click)="openEditModal(video)">Editar</button>
                <button class="btn btn-danger" type="button" (click)="delete(video.id)">Eliminar</button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    </section>

    @if (modalOpen()) {
      <app-video-form-modal
        [mode]="editTarget() ? 'edit' : 'create'"
        [courses]="courses()"
        [video]="editTarget()"
        (saved)="save($event)"
        (closed)="closeModal()">
      </app-video-form-modal>
    }
  `
})
export class AdminDashboardPageComponent {
  private readonly fb = inject(FormBuilder);
  private readonly videoService = inject(VideoService);
  private readonly courseService = inject(CourseService);
  private readonly userAdminService = inject(UserAdminService);
  private readonly feedbackService = inject(FeedbackService);

  readonly videos = signal<Video[]>([]);
  readonly courses = signal<Course[]>([]);
  readonly users = signal<AuthorizedUser[]>([]);
  readonly modalOpen = signal(false);
  readonly editTarget = signal<Video | null>(null);
  readonly editingCourseId = signal<number | null>(null);
  readonly errorMessage = signal('');

  readonly courseForm = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(120)]],
    description: ['', [Validators.required, Validators.maxLength(1000)]],
    googleDriveFolderUrl: [''],
    isActive: [true]
  });

  readonly importForm = this.fb.group({
    targetMode: this.fb.nonNullable.control<'new' | 'existing'>('new'),
    folderUrl: ['', [Validators.required]],
    courseName: [''],
    courseId: [''],
    isActive: [true]
  });

  readonly userForm = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email]],
    role: ['ROLE_USER' as 'ROLE_ADMIN' | 'ROLE_USER', [Validators.required]],
    active: [true]
  });

  constructor() {
    this.loadCourses();
    this.loadVideos();
    this.loadUsers();
  }

  openCreateModal(): void {
    this.editTarget.set(null);
    this.modalOpen.set(true);
  }

  openEditModal(video: Video): void {
    this.editTarget.set(video);
    this.modalOpen.set(true);
  }

  closeModal(): void {
    this.modalOpen.set(false);
  }

  connectGoogleDrive(): void {
    window.location.href = `${environment.backendBaseUrl}/oauth2/authorization/google`;
  }

  saveCourse(): void {
    if (this.courseForm.invalid) {
      this.courseForm.markAllAsTouched();
      this.feedbackService.warning('Revisá el formulario', 'Completá nombre y descripción del curso.');
      return;
    }

    const payload = this.courseForm.getRawValue() as CoursePayload;
    const request$ = this.editingCourseId()
      ? this.courseService.update(this.editingCourseId()!, payload)
      : this.courseService.create(payload);

    request$.subscribe({
      next: () => {
        const editing = this.editingCourseId() !== null;
        this.resetCourseForm();
        this.loadCourses();
        this.loadVideos();
        this.feedbackService.success(
          editing ? 'Curso actualizado' : 'Curso creado',
          editing
            ? 'Los cambios del curso ya quedaron guardados.'
            : 'El curso ya está disponible para administrar videos.'
        );
      },
      error: (error) => this.showError(
        error,
        this.editingCourseId() ? 'No se pudo actualizar el curso.' : 'No se pudo crear el curso.'
      )
    });
  }

  startCourseEditing(course: Course): void {
    this.editingCourseId.set(course.id);
    this.courseForm.reset({
      name: course.name,
      description: course.description,
      googleDriveFolderUrl: course.googleDriveFolderUrl ?? '',
      isActive: course.isActive
    });
  }

  cancelCourseEditing(): void {
    this.resetCourseForm();
  }

  importFolder(): void {
    if (this.importForm.invalid) {
      this.importForm.markAllAsTouched();
      this.feedbackService.warning('Falta la carpeta', 'Pegá la URL de Google Drive antes de importar.');
      return;
    }

    const value = this.importForm.getRawValue();
    const payload: DriveFolderImportPayload = {
      folderUrl: value.folderUrl ?? '',
      courseName: value.courseName ?? '',
      isActive: value.isActive ?? true
    };

    if (value.targetMode === 'existing') {
      const courseId = Number(value.courseId);
      if (!courseId) {
        this.feedbackService.warning('Elegí un curso', 'Seleccioná el curso donde querés cargar los videos.');
        return;
      }

      this.courseService.importFolder(courseId, payload).subscribe({
        next: (response) => {
          this.importForm.patchValue({
            targetMode: 'new',
            folderUrl: '',
            courseName: '',
            courseId: '',
            isActive: true
          });
          this.errorMessage.set('');
          this.feedbackService.success(
            'Importación completada',
            `Se importaron ${response.importedCount} videos dentro del curso ${response.courseName}.`
          );
          this.loadCourses();
          this.loadVideos();
        },
        error: (error) => this.showError(
          error,
          'No se pudo importar la carpeta dentro del curso seleccionado.'
        )
      });
      return;
    }

    this.courseService.createFromFolder(payload).subscribe({
      next: (response) => {
        this.importForm.patchValue({
          targetMode: 'new',
          folderUrl: '',
          courseName: '',
          courseId: '',
          isActive: true
        });
        this.errorMessage.set('');
        this.feedbackService.success(
          'Importación completada',
          `Se importaron ${response.importedCount} videos en el curso ${response.courseName}.`
        );
        this.loadCourses();
        this.loadVideos();
      },
      error: (error) => this.showError(
        error,
        'No se pudo importar la carpeta. Salí, volvé a ingresar con Google y aceptá el permiso de Google Drive.'
      )
    });
  }

  createUser(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      this.feedbackService.warning('Datos incompletos', 'Ingresá nombre, Gmail válido y rol del usuario.');
      return;
    }

    this.userAdminService.create(this.userForm.getRawValue() as AuthorizedUserPayload).subscribe({
      next: () => {
        this.userForm.reset({
          fullName: '',
          email: '',
          role: 'ROLE_USER',
          active: true
        });
        this.loadUsers();
        this.feedbackService.success('Usuario autorizado', 'Ese Gmail ya puede ingresar con Google.');
      },
      error: (error) => this.showError(error, 'No se pudo crear el usuario autorizado.')
    });
  }

  toggleUserStatus(user: AuthorizedUser): void {
    this.userAdminService.updateStatus(user.id, !user.active).subscribe({
      next: () => {
        this.loadUsers();
        this.feedbackService.info(
          user.active ? 'Usuario desactivado' : 'Usuario activado',
          user.active ? 'Ese Gmail ya no podrá ingresar a IrmaosVideo.' : 'Ese Gmail ya puede ingresar a IrmaosVideo.'
        );
      },
      error: (error) => this.showError(error, 'No se pudo actualizar el estado del usuario.')
    });
  }

  toggleCourseStatus(course: Course): void {
    this.courseService.updateStatus(course.id, !course.isActive).subscribe({
      next: () => {
        this.loadCourses();
        this.loadVideos();
        this.feedbackService.info(
          course.isActive ? 'Curso desactivado' : 'Curso activado',
          course.isActive
            ? 'Los usuarios ya no verán este curso ni sus videos.'
            : 'Los usuarios volverán a ver este curso y sus videos activos.'
        );
      },
      error: (error) => this.showError(error, 'No se pudo actualizar el estado del curso.')
    });
  }

  save(payload: VideoPayload): void {
    const request$ = this.editTarget()
      ? this.videoService.update(this.editTarget()!.id, payload)
      : this.videoService.create(payload);

    request$.subscribe({
      next: () => {
        this.closeModal();
        this.loadVideos();
        this.feedbackService.success(
          this.editTarget() ? 'Video actualizado' : 'Video creado',
          'Los cambios ya quedaron guardados.'
        );
      },
      error: (error) => this.showError(error, 'No se pudo guardar el video.')
    });
  }

  async delete(id: number): Promise<void> {
    const confirmed = await this.feedbackService.confirm({
      title: 'Eliminar video',
      text: 'Esta acción elimina el video de IrmaosVideo. No borra el archivo de Google Drive.',
      confirmText: 'Eliminar',
      cancelText: 'Cancelar'
    });

    if (!confirmed) {
      return;
    }

    this.videoService.delete(id).subscribe({
      next: () => {
        this.loadVideos();
        this.feedbackService.success('Video eliminado', 'El video ya no aparece en IrmaosVideo.');
      },
      error: (error) => this.showError(error, 'No se pudo eliminar el video.')
    });
  }

  private loadVideos(): void {
    this.errorMessage.set('');
    this.videoService.getVideos(0, 20).subscribe({
      next: (response) => this.videos.set(response.content.filter((video) => video.isActive)),
      error: (error) => this.errorMessage.set(error.error?.message ?? 'No se pudo cargar la administración.')
    });
  }

  private loadCourses(): void {
    this.courseService.getCourses().subscribe({
      next: (courses) => this.courses.set(courses.filter((course) => course.isActive)),
      error: (error) => this.errorMessage.set(error.error?.message ?? 'No se pudieron cargar los cursos.')
    });
  }

  private resetCourseForm(): void {
    this.editingCourseId.set(null);
    this.courseForm.reset({
      name: '',
      description: '',
      googleDriveFolderUrl: '',
      isActive: true
    });
  }

  private loadUsers(): void {
    this.userAdminService.getUsers().subscribe({
      next: (users) => this.users.set(users),
      error: (error) => this.errorMessage.set(error.error?.message ?? 'No se pudieron cargar los usuarios.')
    });
  }

  private showError(error: { error?: { message?: string } }, fallback: string): void {
    const message = error.error?.message ?? fallback;
    this.errorMessage.set(message);
    this.feedbackService.error('La operación falló', message);
  }
}

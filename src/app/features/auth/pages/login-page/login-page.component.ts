import { Component, ElementRef, ViewChild, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiErrorComponent } from '../../../../shared/components/api-error/api-error.component';
import { AuthService } from '../../../../core/services/auth.service';
import { FeedbackService } from '../../../../core/services/feedback.service';
import { environment } from '../../../../../environments/environment';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize(config: { client_id: string; callback: (response: { credential: string }) => void }): void;
          renderButton(parent: HTMLElement, options: Record<string, unknown>): void;
        };
      };
    };
  }
}

@Component({
  selector: 'app-login-page',
  standalone: true,
  imports: [ApiErrorComponent],
  template: `
    <section class="auth-page">
      <div class="auth-card auth-card--mobile-first">
        <div class="auth-copy">
          <span class="eyebrow">Acceso Google</span>
          <h1>Entrá a tu biblioteca</h1>
          <p>Iniciá sesión con tu Gmail autorizado. El acceso lo decide IrmaosVideo según los correos habilitados en administración.</p>
        </div>

        <div class="form-grid">
          @if (!googleButtonVisible()) {
            <button class="btn btn-primary auth-google-trigger" type="button" [disabled]="googleLoading()" (click)="prepareGoogleLogin()">
              {{ googleLoading() ? 'Preparando acceso...' : 'Continuar con Google' }}
            </button>
          }

          <div #googleButton class="auth-google-slot" [class.auth-google-slot--visible]="googleButtonVisible()"></div>
          <app-api-error [message]="errorMessage()"></app-api-error>
        </div>

        <p class="auth-footer">
          Si tu correo no está habilitado o está inactivo, no vas a poder ingresar.
        </p>
      </div>
    </section>
  `
})
export class LoginPageComponent {
  private readonly authService = inject(AuthService);
  private readonly route = inject(ActivatedRoute);
  private readonly feedbackService = inject(FeedbackService);

  @ViewChild('googleButton', { static: true }) googleButtonRef!: ElementRef<HTMLElement>;

  readonly errorMessage = signal(this.route.snapshot.queryParamMap.get('error') ?? '');
  readonly googleLoading = signal(false);
  readonly googleButtonVisible = signal(false);

  prepareGoogleLogin(): void {
    if (!environment.googleClientId) {
      this.errorMessage.set('Falta configurar Google Client ID.');
      return;
    }

    this.errorMessage.set('');
    this.googleLoading.set(true);

    if (window.google?.accounts?.id) {
      this.renderGoogleButton();
      return;
    }

    const existingScript = document.querySelector('script[data-google-gsi="true"]');
    if (existingScript) {
      window.setTimeout(() => this.renderGoogleButton(), 250);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.dataset['googleGsi'] = 'true';
    script.onload = () => this.renderGoogleButton();
    script.onerror = () => {
      this.googleLoading.set(false);
      this.errorMessage.set('No se pudo cargar Google en este entorno. Revisá el origen autorizado en Google Cloud.');
    };
    document.head.appendChild(script);
  }

  private renderGoogleButton(): void {
    if (!window.google?.accounts?.id) {
      this.googleLoading.set(false);
      this.errorMessage.set('Google no quedó disponible para iniciar sesión.');
      return;
    }

    const container = this.googleButtonRef.nativeElement;
    container.innerHTML = '';
    this.googleButtonVisible.set(true);

    window.google.accounts.id.initialize({
      client_id: environment.googleClientId,
      callback: ({ credential }) => this.handleGoogleCredential(credential)
    });

    window.google.accounts.id.renderButton(container, {
      theme: 'outline',
      size: 'large',
      shape: 'pill',
      text: 'continue_with',
      width: Math.min(window.innerWidth - 96, 360)
    });

    this.googleLoading.set(false);
  }

  private handleGoogleCredential(idToken: string): void {
    this.errorMessage.set('');
    this.authService.loginWithGoogle({ idToken }).subscribe({
      next: () => {
        window.location.href = '/videos';
      },
      error: (error) => {
        const message = error.error?.message ?? 'No se pudo iniciar sesión con Google.';
        this.errorMessage.set(message);
        this.feedbackService.error('Ingreso denegado', message);
      }
    });
  }
}

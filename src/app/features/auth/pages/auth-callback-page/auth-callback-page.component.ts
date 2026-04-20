import { Component, inject } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../../core/services/auth.service';
import { AuthResponse } from '../../../../core/models/auth.models';
import { FeedbackService } from '../../../../core/services/feedback.service';

@Component({
  selector: 'app-auth-callback-page',
  standalone: true,
  template: `
    <section class="auth-page">
      <div class="auth-card">
        <div class="auth-copy">
          <span class="eyebrow">Validando acceso</span>
          <h1>Ingresando a IrmaosVideo</h1>
          <p>Estamos terminando de crear tu sesión.</p>
        </div>
      </div>
    </section>
  `
})
export class AuthCallbackPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly feedbackService = inject(FeedbackService);

  constructor() {
    const params = this.route.snapshot.queryParamMap;
    const token = params.get('token');

    if (!token) {
      this.feedbackService.error('No se pudo iniciar sesión', 'Google no devolvió una sesión válida. Intentá ingresar nuevamente.');
      this.router.navigate(['/login'], { queryParams: { error: 'No se recibió una sesión válida desde Google' } });
      return;
    }

    const response: AuthResponse = {
      accessToken: token,
      tokenType: 'Bearer',
      userId: Number(params.get('userId')),
      fullName: params.get('fullName') ?? '',
      email: params.get('email') ?? '',
      role: (params.get('role') as 'ROLE_ADMIN' | 'ROLE_USER') ?? 'ROLE_USER'
    };

    this.authService.acceptSsoSession(response);
    this.feedbackService.success('Ingreso correcto', `Bienvenido a IrmaosVideo, ${response.fullName || response.email}.`);
    this.router.navigate(['/videos']);
  }
}

import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="auth-page">
      <div class="auth-card">
        <div class="auth-copy">
          <span class="eyebrow">Acceso gestionado</span>
          <h1>Usuarios autorizados</h1>
          <p>El acceso a IrmaosVideo se habilita desde administración. Cada usuario ingresa con su cuenta de Google autorizada.</p>
        </div>

        <p class="auth-footer">
          Si ya te habilitaron el acceso:
          <a routerLink="/login">Ingresar</a>
        </p>
      </div>
    </section>
  `
})
export class RegisterPageComponent {}

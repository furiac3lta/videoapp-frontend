import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="navbar">
      <div class="container navbar__inner">
        <a routerLink="/videos" class="navbar__brand">IrmaosVideo</a>

        @if (authService.isAuthenticated()) {
          <div class="navbar__desktop-links">
            <a routerLink="/videos" routerLinkActive="active-link">Cursos</a>
            @if (authService.isAdmin()) {
              <a routerLink="/admin" routerLinkActive="active-link">Administración</a>
            }
            <span class="navbar__user">{{ currentUserName() }}</span>
            <button type="button" class="navbar__logout" (click)="logout()">Salir</button>
          </div>

          <button
            class="navbar__toggle"
            type="button"
            [attr.aria-expanded]="menuOpen()"
            aria-label="Abrir menú"
            (click)="toggleMenu()">
            Menú
          </button>
        } @else {
          <a routerLink="/login" class="navbar__signin">Ingresar</a>
        }
      </div>
    </header>

    @if (authService.isAuthenticated() && menuOpen()) {
      <div class="navbar-sheet-backdrop" (click)="closeMenu()"></div>
      <aside class="navbar-sheet">
        <div class="navbar-sheet__header">
          <strong>{{ currentUserName() }}</strong>
          <span>{{ authService.isAdmin() ? 'Administrador' : 'Usuario' }}</span>
        </div>

        <nav class="navbar-sheet__nav">
          <a routerLink="/videos" routerLinkActive="active-link" (click)="closeMenu()">Cursos</a>
          @if (authService.isAdmin()) {
            <a routerLink="/admin" routerLinkActive="active-link" (click)="closeMenu()">Administración</a>
          }
          <button type="button" class="navbar-sheet__logout" (click)="logout()">Salir</button>
        </nav>
      </aside>
    }

    @if (authService.isAuthenticated()) {
      <nav class="mobile-tabbar">
        <a routerLink="/videos" routerLinkActive="mobile-tabbar__item--active" class="mobile-tabbar__item">Cursos</a>
        @if (authService.isAdmin()) {
          <a routerLink="/admin" routerLinkActive="mobile-tabbar__item--active" class="mobile-tabbar__item">Admin</a>
        }
        <button type="button" class="mobile-tabbar__item" (click)="logout()">Salir</button>
      </nav>
    }
  `
})
export class NavbarComponent {
  readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  readonly menuOpen = signal(false);
  readonly isDesktop = signal(typeof window !== 'undefined' ? window.innerWidth >= 768 : false);
  readonly currentUserName = computed(() => this.authService.currentUser()?.fullName ?? 'Tu cuenta');

  @HostListener('window:resize')
  onResize(): void {
    if (typeof window === 'undefined') {
      return;
    }

    const desktop = window.innerWidth >= 768;
    this.isDesktop.set(desktop);
    if (desktop) {
      this.menuOpen.set(false);
    }
  }

  toggleMenu(): void {
    if (this.isDesktop()) {
      return;
    }
    this.menuOpen.set(!this.menuOpen());
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  logout(): void {
    this.authService.logout();
    this.menuOpen.set(false);
    this.router.navigate(['/login']);
  }
}

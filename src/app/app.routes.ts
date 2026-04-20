import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';

export const routes: Routes = [
  { path: 'login', loadComponent: () => import('./features/auth/pages/login-page/login-page.component').then((m) => m.LoginPageComponent) },
  { path: 'auth/callback', loadComponent: () => import('./features/auth/pages/auth-callback-page/auth-callback-page.component').then((m) => m.AuthCallbackPageComponent) },
  { path: 'register', redirectTo: 'login' },
  { path: '', pathMatch: 'full', redirectTo: 'videos' },
  { path: 'videos', loadComponent: () => import('./features/videos/pages/home-page/home-page.component').then((m) => m.HomePageComponent), canActivate: [authGuard] },
  { path: 'courses/:id', loadComponent: () => import('./features/videos/pages/course-detail-page/course-detail-page.component').then((m) => m.CourseDetailPageComponent), canActivate: [authGuard] },
  { path: 'videos/:id', loadComponent: () => import('./features/videos/pages/video-detail-page/video-detail-page.component').then((m) => m.VideoDetailPageComponent), canActivate: [authGuard] },
  { path: 'admin', loadComponent: () => import('./features/admin/pages/admin-dashboard-page/admin-dashboard-page.component').then((m) => m.AdminDashboardPageComponent), canActivate: [authGuard, adminGuard] },
  { path: '**', redirectTo: 'videos' }
];

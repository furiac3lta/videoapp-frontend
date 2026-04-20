import { HttpErrorResponse, HttpEvent, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, MonoTypeOperatorFunction, throwError } from 'rxjs';
import { TokenStorageService } from '../services/token-storage.service';
import { FeedbackService } from '../services/feedback.service';

let handlingUnauthorized = false;

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const tokenStorage = inject(TokenStorageService);
  const router = inject(Router);
  const feedbackService = inject(FeedbackService);
  const token = tokenStorage.getToken();

  if (!token) {
    return next(request).pipe(handleUnauthorized(tokenStorage, router, feedbackService));
  }

  return next(request.clone({
    setHeaders: {
      Authorization: `Bearer ${token}`
    }
  })).pipe(handleUnauthorized(tokenStorage, router, feedbackService));
};

function handleUnauthorized(
  tokenStorage: TokenStorageService,
  router: Router,
  feedbackService: FeedbackService
): MonoTypeOperatorFunction<HttpEvent<unknown>> {
  return catchError((error: HttpErrorResponse) => {
    if (error.status === 401 && error.url?.includes('/api/') && !handlingUnauthorized) {
      handlingUnauthorized = true;
      tokenStorage.clear();
      feedbackService.warning('Sesión vencida', 'Volvé a ingresar con Google para continuar usando IrmaosVideo.');
      void router.navigate(['/login']).finally(() => {
        handlingUnauthorized = false;
      });
    }

    return throwError(() => error);
  });
}

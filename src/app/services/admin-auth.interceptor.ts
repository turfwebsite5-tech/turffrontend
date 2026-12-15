import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

const ADMIN_TOKEN_KEY = 'unleash_admin_token';

export const adminAuthInterceptor: HttpInterceptorFn = (req, next) => {
  const isAdminEndpoint = req.url.includes('/admin/') && !req.url.includes('/admin/auth/login');

  let authReq = req;
  if (isAdminEndpoint && typeof sessionStorage !== 'undefined') {
    const token = sessionStorage.getItem(ADMIN_TOKEN_KEY);
    if (token) {
      authReq = req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      });
    }
  }

  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {
      if (isAdminEndpoint && err.status === 401 && typeof sessionStorage !== 'undefined') {
        sessionStorage.removeItem(ADMIN_TOKEN_KEY);
      }
      return throwError(() => err);
    })
  );
};

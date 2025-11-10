import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, BehaviorSubject, throwError } from 'rxjs';
import { catchError, filter, switchMap, take } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  private refreshing = false;
  private refresh$ = new BehaviorSubject<string | null>(null);

  constructor(private auth: AuthService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    const withAuth = this.addAuth(req, this.auth.access);
    return next.handle(withAuth).pipe(
      catchError((err: HttpErrorResponse) => {
        if (err.status === 401 && this.auth.refreshToken) {
          return this.handle401(withAuth, next);
        }
        return throwError(() => err);
      })
    );
  }

  private addAuth(req: HttpRequest<any>, token: string | null) {
    return token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req;
  }

  private handle401(req: HttpRequest<any>, next: HttpHandler) {
    if (!this.refreshing) {
      this.refreshing = true;
      this.refresh$.next(null);

      return this.auth.refresh(this.auth.refreshToken!).pipe(
        switchMap(res => {
          this.refreshing = false;
          const access = res.data.accessToken;
          const refresh = res.data.refreshToken;
          this.auth.setTokens(access, refresh);
          this.refresh$.next(access);
          return next.handle(this.addAuth(req, access));
        }),
        catchError(e => {
          this.refreshing = false;
          this.auth.clear();
          return throwError(() => e);
        })
      );
    } else {
      return this.refresh$.pipe(
        filter(t => t !== null),
        take(1),
        switchMap(t => next.handle(this.addAuth(req, t)))
      );
    }
  }
}

import { Injectable, NgZone } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { fromEvent, merge, Subscription, timer } from 'rxjs';
import { filter } from 'rxjs/operators';
import { AuthService } from './auth.service';

const LAST_ACTIVITY_KEY = 'last_activity_at';
const IDLE_MS = 5 * 60 * 1000
const WARNING_MS = 30 * 1000

@Injectable({ providedIn: 'root' })
export class IdleService {
  private sub?: Subscription;
  private warningTimer?: any;
  private logoutTimer?: any;

  constructor(
    private zone: NgZone,
    private router: Router,
    private auth: AuthService
  ) {}

  start() {
    this.stop();

    const activity$ = merge(
      fromEvent(document, 'mousemove'),
      fromEvent(document, 'mousedown'),
      fromEvent(document, 'keydown'),
      fromEvent(document, 'scroll'),
      fromEvent(document, 'touchstart'),
      fromEvent(window, 'focus'),
      this.router.events.pipe(filter(e => e instanceof NavigationEnd))
    );

    this.touch();

    this.zone.runOutsideAngular(() => {
      this.sub = activity$.subscribe(() => this.touch());
    });

    window.addEventListener('storage', this.onStorage);
    document.addEventListener('visibilitychange', this.onVisibilityChange);
  }

  stop() {
    this.sub?.unsubscribe();
    this.sub = undefined;
    this.clearTimers();
    window.removeEventListener('storage', this.onStorage);
    document.removeEventListener('visibilitychange', this.onVisibilityChange);
  }

  resetIdle() { this.touch(); }
  private touch() {
    localStorage.setItem(LAST_ACTIVITY_KEY, Date.now().toString());
    this.scheduleTimers();
  }

  private scheduleTimers() {
    this.clearTimers();

    const now = Date.now();
    const last = Number(localStorage.getItem(LAST_ACTIVITY_KEY) || now);
    const elapsed = now - last;

    const toLogout = Math.max(IDLE_MS - elapsed, 0);
    const toWarning = Math.max(toLogout - WARNING_MS, 0);

    if (WARNING_MS > 0) {
      this.warningTimer = setTimeout(() => {
      }, toWarning);
    }

    this.logoutTimer = setTimeout(() => this.forceLogout(), toLogout);
  }

  private clearTimers() {
    if (this.warningTimer) { clearTimeout(this.warningTimer); this.warningTimer = undefined; }
    if (this.logoutTimer) { clearTimeout(this.logoutTimer); this.logoutTimer = undefined; }
  }

  private forceLogout() {
    if (!this.auth.accessToken) return;
    localStorage.setItem('logout_broadcast', Date.now().toString());

    this.auth.logout().subscribe({
      next: _ => this.finish(),
      error: _ => this.finish()
    });

    this.router.navigateByUrl('/login', { replaceUrl: true });
  }

  private finish() {
    this.auth.signOutClientSide();
    this.stop();
  }

  private onStorage = (e: StorageEvent) => {
    if (e.key === 'logout_broadcast') {
      this.finish();
    }
    if (e.key === LAST_ACTIVITY_KEY) {
      this.scheduleTimers();
    }
  };

  private onVisibilityChange = () => {
    if (document.visibilityState === 'visible') this.scheduleTimers();
  };
}

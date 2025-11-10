import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth.service';
import { ConfirmDialogComponent } from '../confirm-dialog/confirm-dialog.component'; // ajusta ruta si está en shared/

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent {
  loggingOut = false;

  get isAuthenticated(): boolean {
    return !!localStorage.getItem('access');
  }
  get username(): string {
    return localStorage.getItem('username') ?? '';
  }

  constructor(private dialog: MatDialog, private auth: AuthService, private router: Router) {}

  logout(): void {
    if (this.loggingOut) return;

    const ref = this.dialog.open(ConfirmDialogComponent, {
      width: '380px',
      data: {
        title: 'Cerrar sesión',
        message: '¿Seguro que deseas cerrar sesión?',
        confirmText: 'Sí, cerrar sesión',
        cancelText: 'Cancelar'
      },
      disableClose: true
    });

    ref.afterClosed().subscribe((ok: boolean) => {
      if (!ok) return;
      this.loggingOut = true;

      this.auth.logout().subscribe({
        next: _ => this.finishLogout(),
        error: _ => this.finishLogout()
      });
    });
  }

  private finishLogout() {
    this.auth.signOutClientSide();
    this.router.navigateByUrl('/login', { replaceUrl: true });
    this.loggingOut = false;
  }
}

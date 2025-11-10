import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from 'src/app/core/services/auth.service';
import { IdleService } from 'src/app/core/services/idle.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent {
  loading = false;
  hidePassword = true;
  errorMessage = '';
  debug = false;

  form = this.fb.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    remember: [true],
  });

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
    private snack: MatSnackBar,
    private idle: IdleService
  ) {
    const remembered = localStorage.getItem('remember_username');
    if (remembered) this.form.patchValue({ username: remembered, remember: true });
  }

  submit(): void {
    this.errorMessage = '';
    if (this.form.invalid || this.loading) return;

    const { username, password, remember } = this.form.value;
    this.loading = true;

    this.auth.login({ username: username!, password: password! }).subscribe({
      next: (res: any) => {
        this.loading = false;

        if (!res?.success) {
          this.errorMessage = res?.message ?? 'No fue posible iniciar sesión.';
          this.snack.open(this.errorMessage, 'Cerrar', { duration: 3000 });
          return;
        }

        const data = res.data;
        this.auth.setTokens(data.accessToken, data.refreshToken);

        if (remember) localStorage.setItem('remember_username', username!);
        else localStorage.removeItem('remember_username');

        localStorage.setItem('roleId', String(data.roleId ?? ''));
        localStorage.setItem('username', data.username ?? '');

        const roleId = Number(data.roleId);
        if (roleId === 2) this.router.navigate(['/voter']);
        else this.router.navigate(['/admin']);

        this.auth.setTokens(data.accessToken, data.refreshToken);
        this.idle.start();

        this.snack.open('¡Bienvenido!', 'OK', { duration: 2000 });
      },
      error: (err) => {
        this.loading = false;
        const msg =
          err?.error?.message ??
          err?.error?.Message ??
          err?.message ??
          'Error al iniciar sesión.';
        this.errorMessage = msg;
        this.snack.open(this.errorMessage, 'Cerrar', { duration: 3500 });
      },
    });
  }

  goToAdmin(): void {
    this.router.navigate(['/admin']);
  }
}

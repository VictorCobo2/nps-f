import { Component } from '@angular/core';
import { AuthService } from './core/services/auth.service';
import { IdleService } from './core/services/idle.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent {
  title = 'nps-f';
  constructor(private auth: AuthService, private idle: IdleService) {
    if (this.auth.accessToken) this.idle.start();
  }
}

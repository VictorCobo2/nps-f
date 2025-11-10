import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

interface LoginReq {
  username: string;
  password: string;
}
interface LoginRes {
  success: boolean;
  data: {
    accessToken: string;
    expiresAt: string;
    refreshToken: string;
    refreshExpiresAt: string;
    userId: number;
    username: string;
    roleId: number;
  };
}
interface RefreshReq {
  refreshToken: string;
}
interface RefreshRes {
  success: boolean;
  data: {
    accessToken: string;
    expiresAt: string;
    refreshToken: string;
    refreshExpiresAt: string;
  };
}
const ACCESS_KEY = 'access';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = environment.apiUrl;
  
  get accessToken(): string | null { return localStorage.getItem(ACCESS_KEY); }

  constructor(private http: HttpClient) {}

  login(body: LoginReq) {
    return this.http.post<LoginRes>(`${this.api}/auth/login`, body);
  }
  register(body: { username: string; password: string }) {
    return this.http.post(`${this.api}/auth/register`, body);
  }
  refresh(refreshToken: string) {
    return this.http.post<RefreshRes>(`${this.api}/auth/refresh`, {
      refreshToken,
    });
  }

  logout() {
    const refresh = this.refreshToken;
    return this.http.post(`${this.api}/auth/logout`, { refreshToken: refresh });
  }

  signOutClientSide() {
    this.clear();
    localStorage.removeItem('roleId');
    localStorage.removeItem('username');
  }

  setTokens(access: string, refresh: string) {
    localStorage.setItem('access', access);
    localStorage.setItem('refresh', refresh);
  }
  get access() {
    return localStorage.getItem('access');
  }
  get refreshToken() {
    return localStorage.getItem('refresh');
  }
  clear() {
    localStorage.removeItem('access');
    localStorage.removeItem('refresh');
  }
}

import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';

@Injectable({ providedIn: 'root' })
export class RoleGuard implements CanActivate {
  constructor(private router: Router) {}
  canActivate(route: ActivatedRouteSnapshot) {
    const token = localStorage.getItem('access');
    if (!token) {
      this.router.navigate(['/login']);
      return false;
    }
    const roles = route.data['roles'] as string[]; // e.g., ['Voter'] o ['Admin']
    const payload: any = jwtDecode(token);
    const role =
      payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
    if (roles.includes(role)) return true;
    this.router.navigate(['/']);
    return false;
  }
}

import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuard implements CanActivate {
  
  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    console.log('RoleGuard - Vérification du rôle');
    
    const requiredRole = route.data['role'];
    const user = this.authService.getCurrentUser();
    
    console.log('Rôle requis:', requiredRole);
    console.log('Utilisateur actuel:', user);
    
    if (!user) {
      console.log('Aucun utilisateur connecté, redirection vers login');
      this.router.navigate(['/login']);
      return false;
    }

    if (this.authService.hasRole(requiredRole)) {
      console.log('Rôle autorisé, accès accordé');
      return true;
    } else {
      console.log('Rôle non autorisé, redirection basée sur le rôle utilisateur');
      // Rediriger vers le bon espace selon le rôle de l'utilisateur
      this.authService.redirectAfterLogin();
      return false;
    }
  }
}
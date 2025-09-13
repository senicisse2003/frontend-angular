import { Component, OnInit } from '@angular/core';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Observable } from 'rxjs';
import { map, shareReplay } from 'rxjs/operators';

import { AuthService } from '../../core/auth/auth.service';
import { User } from '../../shared/models/user.model';

@Component({
  selector: 'app-patient-layout',
  templateUrl: './patient-layout.component.html',
  styleUrls: ['./patient-layout.component.css']
})
export class PatientLayoutComponent implements OnInit {
  isHandset$: Observable<boolean>;
  sidenavOpened = true;
  user: User | null = null;

  constructor(
    private breakpointObserver: BreakpointObserver,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.isHandset$ = this.breakpointObserver.observe(Breakpoints.Handset)
      .pipe(
        map(result => result.matches),
        shareReplay()
      );
  }

  ngOnInit(): void {
    this.isHandset$.subscribe(isHandset => {
      this.sidenavOpened = !isHandset;
    });
    
    // Charger les données utilisateur
    this.authService.currentUser$.subscribe(user => {
      this.user = user;
    });
  }

  toggleSidenav(): void {
    this.sidenavOpened = !this.sidenavOpened;
  }

  // Méthodes pour les composants enfants
  onMenuToggle(): void {
    this.toggleSidenav();
  }

  onLogout(): void {
    const confirmed = confirm('Êtes-vous sûr de vouloir vous déconnecter ?');
    
    if (confirmed) {
      this.authService.logout().subscribe({
        next: () => {
          this.snackBar.open('Déconnexion réussie', 'Fermer', {
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.router.navigate(['/login']);
        },
        error: (error) => {
          console.error('Erreur lors de la déconnexion:', error);
          // Même en cas d'erreur, on déconnecte côté client
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          this.router.navigate(['/login']);
        }
      });
    }
  }

  getCurrentUser(): User | null {
    return this.user;
  }
}
import { Component, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AuthService } from '../../../core/auth/auth.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-header',
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  @Input() title = 'Plateforme Médicale';
  @Output() menuToggle = new EventEmitter<void>();
  @Output() logoutEvent = new EventEmitter<void>();

  user: User | null = null;

  constructor(
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.user = user;
    });
  }

  toggleMenu(): void {
    this.menuToggle.emit();
  }

  logout(): void {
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
          // Forcer la déconnexion côté client
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          this.authService.clearAuth();
          this.router.navigate(['/login']);
        }
      });
    }
  }

  getUserName(): string {
    if (this.user) {
      return `${this.user.prenom} ${this.user.nom}`;
    }
    return '';
  }

  getUserRole(): string {
    return this.user?.role || '';
  }

  onProfile(): void {
    // Naviguer vers le profil ou ouvrir une modal
    this.snackBar.open('Fonctionnalité en développement', 'Fermer', {
      duration: 3000
    });
  }

  onSettings(): void {
    // Naviguer vers les paramètres
    this.snackBar.open('Fonctionnalité en développement', 'Fermer', {
      duration: 3000
    });
  }
}
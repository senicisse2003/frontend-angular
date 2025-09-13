import { Component, OnInit } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs/operators';

import { AuthService } from './core/auth/auth.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent implements OnInit {
  title = 'Plateforme Médicale';
  isLoading = true;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Vérifier l'authentification au démarrage
    this.checkAuthentication();
    
    // Écouter les changements de route pour les analytics (Angular 17)
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe((event) => {
      console.log('Navigation vers:', event.url);
    });
  }

  private checkAuthentication(): void {
    // Vérifier si l'utilisateur est connecté
    if (this.authService.isAuthenticated()) {
      // Récupérer les informations utilisateur
      this.authService.me().subscribe({
        next: () => {
          this.isLoading = false;
        },
        error: () => {
          // Token invalide, rediriger vers login
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          this.router.navigate(['/login']);
          this.isLoading = false;
        }
      });
    } else {
      this.isLoading = false;
    }
  }
}
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, catchError, Observable, of, tap } from 'rxjs';
import { Router } from '@angular/router';

import { environment } from '../../../environments/environment';
import { User } from '../../shared/models/user.model';

// Interface pour la réponse Laravel (format actuel)
export interface LaravelResponse {
  success: boolean;
  message: string;
  user?: User;
  token?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  password_confirmation: string;
  role?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(
    private http: HttpClient,
    private router: Router
  ) {
    this.loadUserFromStorage();
    
    // Écouter les événements de navigation pour le debug
    this.router.events.subscribe(event => {
      console.log('Router Event:', event.constructor.name);
      console.log(event);
    });
  }

  register(data: RegisterRequest): Observable<LaravelResponse> {
    return this.http.post<LaravelResponse>(
      `${environment.apiUrl}/register`,
      data
    ).pipe(
      tap(response => {
        console.log('Réponse register:', response);
        if (response.success && response.user && response.token) {
          this.setAuth(response.user, response.token);
        }
      })
    );
  }

  login(credentials: LoginRequest): Observable<LaravelResponse> {
    return this.http.post<LaravelResponse>(
      `${environment.apiUrl}/login`,
      credentials
    ).pipe(
      tap(response => {
        console.log('Réponse login:', response);
        if (response.success && response.user && response.token) {
          this.setAuth(response.user, response.token);
        }
      })
    );
  }

  

  me(): Observable<LaravelResponse> {
    return this.http.get<LaravelResponse>(`${environment.apiUrl}/me`).pipe(
      tap(response => {
        console.log('Réponse me:', response);
        if (response.success && response.user) {
          this.currentUserSubject.next(response.user);
        }
      })
    );
  }

  private setAuth(user: User, token: string): void {
    console.log('SetAuth - User:', user, 'Token:', token);
    
    // Stocker le token et l'utilisateur
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    
    // Mettre à jour le BehaviorSubject
    this.currentUserSubject.next(user);
    
    console.log('Auth stocké avec succès');
  }

  
  private loadUserFromStorage(): void {
    const token = localStorage.getItem('token');
    const userStr = localStorage.getItem('user');
    
    console.log('LoadUserFromStorage - Token:', token, 'User:', userStr);
    
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        console.log('User parsé:', user);
        this.currentUserSubject.next(user);
      } catch (error) {
        console.error('Erreur lors du parsing user:', error);
        this.clearAuth();
      }
    }
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isAuthenticated(): boolean {
    const token = this.getToken();
    const isAuth = !!token;
    console.log('IsAuthenticated:', isAuth, 'Token:', token);
    return isAuth;
  }

  getCurrentUser(): User | null {
    const user = this.currentUserSubject.value;
    console.log('GetCurrentUser:', user);
    return user;
  }

  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    const hasRole = user?.role === role;
    console.log('HasRole:', role, 'User role:', user?.role, 'Result:', hasRole);
    return hasRole;
  }

  // Ajoutez cette méthode publique à votre AuthService

clearAuth(): void {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  this.currentUserSubject.next(null);
}

// Modifiez aussi la méthode logout pour être plus robuste
logout(): Observable<any> {
  return this.http.post(`${environment.apiUrl}/logout`, {}).pipe(
    tap(() => {
      this.clearAuth();
    }),
    catchError((error) => {
      // Même en cas d'erreur, on nettoie le côté client
      this.clearAuth();
      return of({ success: true }); // Retourner un observable de succès
    })
  );
}
  redirectAfterLogin(): void {
    const user = this.getCurrentUser();
    console.log('RedirectAfterLogin - User:', user);
    
    if (user) {
      let route = '/login'; // Fallback
      
      switch (user.role) {
        case 'patient':
          route = '/patient/dashboard';
          break;
        case 'medecin':
          route = '/medecin/dashboard';
          break;
        case 'admin':
          route = '/admin/dashboard';
          break;
        default:
          console.warn('Rôle non reconnu:', user.role);
          route = '/login';
      }
      
      console.log('Redirection vers:', route);
      this.router.navigate([route]).then(success => {
        console.log('Navigation réussie:', success);
      }).catch(error => {
        console.error('Erreur de navigation:', error);
      });
    } else {
      console.error('Aucun utilisateur trouvé pour la redirection');
      this.router.navigate(['/login']);
    }
  }
}
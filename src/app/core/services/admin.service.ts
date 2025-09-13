import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, map, retry } from 'rxjs/operators';

import { ApiService } from '../../core/services/api.service';
import { User, Specialite } from '../../shared/models/user.model';
import { ApiResponse, PaginatedResponse } from '../../shared/models/api.model';

export interface CreateUserRequest {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  password_confirmation: string;
  telephone?: string;
  adresse?: string;
  role: 'patient' | 'medecin' | 'admin';
  statut?: 'actif' | 'inactif' | 'suspendu';
  
  // Champs spécifiques patient
  date_naissance?: string;
  sexe?: 'M' | 'F';
  
  // Champs spécifiques médecin
  specialite_id?: number;
  numero_ordre?: string;
  prix_consultation?: number;
}

export interface UpdateUserRequest {
  nom?: string;
  prenom?: string;
  email?: string;
  telephone?: string;
  adresse?: string;
  statut?: 'actif' | 'inactif' | 'suspendu';
  
  // Champs spécifiques patient
  date_naissance?: string;
  sexe?: 'M' | 'F';
  
  // Champs spécifiques médecin
  specialite_id?: number;
  numero_ordre?: string;
  prix_consultation?: number;
}

export interface CreateSpecialiteRequest {
  nom: string;
  description?: string;
  icone?: string;
  prix_consultation: number;
  active?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private readonly BASE_URL = '/admin';
  
  constructor(private apiService: ApiService) {}

  // ====================
  // GESTION DES UTILISATEURS
  // ====================

  /**
   * Récupérer tous les utilisateurs avec filtres optionnels
   */
  getUsers(filters?: {
    role?: string;
    statut?: string;
    page?: number;
    per_page?: number;
    search?: string;
  }): Observable<{users: User[], total: number}> {
    const params = { ...filters };
    
    return this.apiService.get<any>(`${this.BASE_URL}/utilisateurs`, params).pipe(
      map(response => {
        console.log('Réponse getUsers:', response);
        
        if (!response.success) {
          throw new Error(response.message || 'Erreur lors du chargement des utilisateurs');
        }
        
        let users: User[] = [];
        let total = 0;
        
        // Gérer différents formats de réponse
        if (response.data) {
          if (Array.isArray(response.data)) {
            users = response.data;
            total = response.data.length;
          } else if (response.data.data && Array.isArray(response.data.data)) {
            users = response.data.data;
            total = response.data.total || response.data.data.length;
          } else {
            users = [response.data];
            total = 1;
          }
        }
        
        return { users, total };
      }),
      retry(1),
      catchError(this.handleError.bind(this))
    );
  }

  /**
   * Récupérer un utilisateur par ID
   */
  getUser(id: number): Observable<User> {
    return this.apiService.get<User>(`${this.BASE_URL}/utilisateurs/${id}`).pipe(
      map(response => {
        if (!response.success || !response.data) {
          throw new Error('Utilisateur introuvable');
        }
        return response.data;
      }),
      catchError(this.handleError.bind(this))
    );
  }

  /**
   * Créer un nouvel utilisateur
   */
  createUser(userData: CreateUserRequest): Observable<User> {
    console.log('Service createUser:', userData);
    
    return this.apiService.post<User>(`${this.BASE_URL}/utilisateurs`, userData).pipe(
      map(response => {
        console.log('Réponse createUser:', response);
        
        if (!response.success) {
          throw new Error(response.message || 'Erreur lors de la création de l\'utilisateur');
        }
        
        return response.data!;
      }),
      catchError(this.handleError.bind(this))
    );
  }

  /**
   * Mettre à jour un utilisateur
   */
  updateUser(id: number, userData: UpdateUserRequest): Observable<User> {
    return this.apiService.put<User>(`${this.BASE_URL}/utilisateurs/${id}`, userData).pipe(
      map(response => {
        if (!response.success) {
          throw new Error(response.message || 'Erreur lors de la mise à jour');
        }
        return response.data!;
      }),
      catchError(this.handleError.bind(this))
    );
  }

  /**
   * Changer le statut d'un utilisateur
   */
  updateUserStatus(id: number, statut: 'actif' | 'inactif' | 'suspendu'): Observable<User> {
    return this.apiService.put<User>(`${this.BASE_URL}/utilisateurs/${id}/statut`, { statut }).pipe(
      map(response => {
        if (!response.success) {
          throw new Error(response.message || 'Erreur lors du changement de statut');
        }
        return response.data!;
      }),
      catchError(this.handleError.bind(this))
    );
  }

  /**
   * Supprimer un utilisateur
   */
  deleteUser(id: number): Observable<boolean> {
    return this.apiService.delete(`${this.BASE_URL}/utilisateurs/${id}`).pipe(
      map(response => {
        if (!response.success) {
          throw new Error(response.message || 'Erreur lors de la suppression');
        }
        return true;
      }),
      catchError(this.handleError.bind(this))
    );
  }

  // ====================
  // GESTION DES SPÉCIALITÉS
  // ====================

  /**
   * Récupérer toutes les spécialités
   */
  getSpecialites(): Observable<Specialite[]> {
    // Essayer d'abord l'endpoint admin, puis fallback sur générique
    return this.apiService.get<Specialite[]>(`${this.BASE_URL}/specialites`).pipe(
      map(response => {
        if (!response.success) {
          throw new Error(response.message || 'Erreur lors du chargement des spécialités');
        }
        
        let specialites: Specialite[] = [];
        
        if (response.data) {
          if (Array.isArray(response.data)) {
            specialites = response.data;
          } else if (response.data && Array.isArray(response.data)) {
            specialites = response.data;
          } else {
            specialites = [response.data];
          }
        }
        
        return specialites;
      }),
      catchError(error => {
        console.log('Fallback vers /specialites');
        return this.apiService.get<any>('/specialites').pipe(
          map(response => {
            if (!response.success) {
              throw new Error('Erreur lors du chargement des spécialités');
            }
            
            let fallbackSpecialites: any[] = [];
            if (response.data) {
              if (Array.isArray(response.data)) {
                fallbackSpecialites = response.data;
              } else {
                fallbackSpecialites = [response.data];
              }
            }
            return fallbackSpecialites;
          }),
          catchError(this.handleError.bind(this))
        );
      })
    );
  }

  /**
   * Récupérer une spécialité par ID
   */
  getSpecialite(id: number): Observable<any> {
    return this.apiService.get<any>(`${this.BASE_URL}/specialites/${id}`).pipe(
      map(response => {
        if (!response.success || !response.data) {
          throw new Error('Spécialité introuvable');
        }
        return response.data;
      }),
      catchError(this.handleError.bind(this))
    );
  }

  /**
   * Créer une nouvelle spécialité
   */
  createSpecialite(specialiteData: CreateSpecialiteRequest): Observable<Specialite> {
    console.log('Service createSpecialite:', specialiteData);
    
    return this.apiService.post<Specialite>(`${this.BASE_URL}/specialites`, specialiteData).pipe(
      map(response => {
        console.log('Réponse createSpecialite:', response);
        
        if (!response.success) {
          throw new Error(response.message || 'Erreur lors de la création de la spécialité');
        }
        
        return response.data!;
      }),
      catchError(error => {
        console.log('Fallback création vers /specialites');
        return this.apiService.post<Specialite>('/specialites', specialiteData).pipe(
          map(response => {
            if (!response.success) {
              throw new Error('Erreur lors de la création de la spécialité');
            }
            return response.data!;
          }),
          catchError(this.handleError.bind(this))
        );
      })
    );
  }

  /**
   * Mettre à jour une spécialité
   */
  updateSpecialite(id: number, specialiteData: Partial<CreateSpecialiteRequest>): Observable<Specialite> {
    return this.apiService.put<Specialite>(`${this.BASE_URL}/specialites/${id}`, specialiteData).pipe(
      map(response => {
        if (!response.success) {
          throw new Error(response.message || 'Erreur lors de la mise à jour');
        }
        return response.data!;
      }),
      catchError(error => {
        console.log('Fallback mise à jour vers /specialites');
        return this.apiService.put<Specialite>(`/specialites/${id}`, specialiteData).pipe(
          map(response => {
            if (!response.success) {
              throw new Error('Erreur lors de la mise à jour');
            }
            return response.data!;
          }),
          catchError(this.handleError.bind(this))
        );
      })
    );
  }

  /**
   * Supprimer une spécialité
   */
  deleteSpecialite(id: number): Observable<boolean> {
    return this.apiService.delete(`${this.BASE_URL}/specialites/${id}`).pipe(
      map(response => {
        if (!response.success) {
          throw new Error(response.message || 'Erreur lors de la suppression');
        }
        return true;
      }),
      catchError(error => {
        console.log('Fallback suppression vers /specialites');
        return this.apiService.delete(`/specialites/${id}`).pipe(
          map(response => {
            if (!response.success) {
              throw new Error('Erreur lors de la suppression');
            }
            return true;
          }),
          catchError(this.handleError.bind(this))
        );
      })
    );
  }

  // ====================
  // STATISTIQUES ADMIN
  // ====================

  /**
   * Récupérer les statistiques du dashboard admin
   */
  getDashboardStats(): Observable<any> {
    return this.apiService.get<any>(`${this.BASE_URL}/dashboard`).pipe(
      map(response => {
        if (!response.success) {
          throw new Error('Erreur lors du chargement des statistiques');
        }
        return response.data || {};
      }),
      catchError(this.handleError.bind(this))
    );
  }

  /**
   * Exporter les données utilisateurs
   
  exportUsers(format: 'csv' | 'excel' = 'csv'): Observable<Blob> {
    return this.apiService.get<any>(`${this.BASE_URL}/utilisateurs/export`, { format }, { responseType: 'blob' as 'json' }).pipe(
      map(response => {
        return new Blob([response], { 
          type: format === 'csv' ? 'text/csv' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
        });
      }),
      catchError(this.handleError.bind(this))
    );
  }

  /**
   * Exporter les données spécialités
   
  exportSpecialites(format: 'csv' | 'excel' = 'csv'): Observable<Blob> {
    return this.apiService.get<any>(`${this.BASE_URL}/specialites/export`, { format }, { responseType: 'blob' as 'json' }).pipe(
      map(response => {
        return new Blob([response], { 
          type: format === 'csv' ? 'text/csv' : 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
        });
      }),
      catchError(this.handleError.bind(this))
    );
  }

  // ====================
  // MÉTHODES UTILITAIRES
  // ====================

  /**
   * Gestion centralisée des erreurs
   */
  private handleError(error: any): Observable<never> {
    console.error('Erreur AdminService:', error);
    
    let errorMessage = 'Une erreur inattendue s\'est produite';
    
    if (error.error) {
      if (typeof error.error === 'string') {
        errorMessage = error.error;
      } else if (error.error.message) {
        errorMessage = error.error.message;
      } else if (error.error.errors) {
        // Erreurs de validation Laravel
        const validationErrors = Object.values(error.error.errors).flat();
        errorMessage = (validationErrors as string[]).join(', ');
      }
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    // Log détaillé pour le debugging
    if (error.status) {
      console.error(`Erreur HTTP ${error.status}:`, errorMessage);
    }
    
    return throwError(() => new Error(errorMessage));
  }

  /**
   * Valider les données utilisateur avant envoi
   */
  private validateUserData(userData: CreateUserRequest | UpdateUserRequest): string[] {
    const errors: string[] = [];
    
    if ('email' in userData && userData.email && !this.isValidEmail(userData.email)) {
      errors.push('Format d\'email invalide');
    }
    
    if ('role' in userData && userData.role === 'medecin') {
      if (!userData.specialite_id) {
        errors.push('La spécialité est obligatoire pour un médecin');
      }
      if (!userData.numero_ordre) {
        errors.push('Le numéro d\'ordre est obligatoire pour un médecin');
      }
    }
    
    if ('password' in userData && userData.password && userData.password.length < 8) {
      errors.push('Le mot de passe doit contenir au moins 8 caractères');
    }
    
    return errors;
  }

  /**
   * Valider un email
   */
  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  /**
   * Valider les données spécialité
   */
  private validateSpecialiteData(specialiteData: CreateSpecialiteRequest): string[] {
    const errors: string[] = [];
    
    if (!specialiteData.nom || specialiteData.nom.trim().length < 3) {
      errors.push('Le nom de la spécialité doit contenir au moins 3 caractères');
    }
    
    if (!specialiteData.prix_consultation || specialiteData.prix_consultation < 1000) {
      errors.push('Le prix de consultation doit être supérieur à 1000 FCFA');
    }
    
    return errors;
  }
}
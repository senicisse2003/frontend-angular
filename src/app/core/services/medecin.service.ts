import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from './api.service';
import { Medecin } from '../../shared/models/user.model';
import { CreneauDisponible } from '../../shared/models/rdv.model';
import { ApiResponse, PaginatedResponse } from '../../shared/models/api.model';

@Injectable({
  providedIn: 'root'
})
export class MedecinService {
  
  constructor(private apiService: ApiService) {}

  getMedecins(filters?: any): Observable<PaginatedResponse<Medecin>> {
    return this.apiService.getPaginated<Medecin>('/medecins', filters);
  }

  getMedecin(id: number): Observable<ApiResponse<Medecin>> {
    return this.apiService.get<Medecin>(`/medecins/${id}`);
  }

  getCreneauxDisponibles(medecinId: number, date: string): Observable<ApiResponse<CreneauDisponible[]>> {
    return this.apiService.get<CreneauDisponible[]>(`/medecins/${medecinId}/creneaux`, { date });
  }

  updateProfil(data: Partial<Medecin>): Observable<ApiResponse<Medecin>> {
    return this.apiService.put<Medecin>('/medecin/profil', data);
  }

  updateDisponibilite(disponible: boolean): Observable<ApiResponse<Medecin>> {
    return this.apiService.put<Medecin>('/medecin/disponibilite', { disponible });
  }

  /**
   * NOUVELLE MÉTHODE : Mettre à jour spécifiquement les horaires de travail
   * Utilise la route /medecin/disponibilites
   */
  updateDisponibilites(data: { duree_consultation: number; horaires_travail: any }): Observable<ApiResponse<any>> {
    console.log('Envoi des données de disponibilités:', data);
    return this.apiService.put<any>('/medecin/disponibilites', data);
  }

  statistiques(): Observable<ApiResponse<any>> {
    return this.apiService.get<any>('/medecin/statistiques');
  }
}
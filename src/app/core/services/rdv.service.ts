import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from './api.service';
import { RendezVous } from '../../shared/models/rdv.model';
import { ApiResponse, PaginatedResponse, RendezVousRequest } from '../../shared/models/api.model';

@Injectable({
  providedIn: 'root'
})
export class RdvService {
  
  constructor(private apiService: ApiService) {}

  getRendezVous(): Observable<PaginatedResponse<RendezVous>> {
    return this.apiService.getPaginated<RendezVous>('/rendez-vous');
  }

  getRendezVousById(id: number): Observable<ApiResponse<RendezVous>> {
    return this.apiService.get<RendezVous>(`/rendez-vous/${id}`);
  }

  creerRendezVous(data: RendezVousRequest): Observable<ApiResponse<RendezVous>> {
    return this.apiService.post<RendezVous>('/rendez-vous', data);
  }

  confirmerRendezVous(id: number): Observable<ApiResponse<RendezVous>> {
    return this.apiService.post<RendezVous>(`/rendez-vous/${id}/confirmer`, {});
  }

  annulerRendezVous(id: number): Observable<ApiResponse<RendezVous>> {
    return this.apiService.post<RendezVous>(`/rendez-vous/${id}/annuler`, {});
  }
  // NOUVELLE MÉTHODE : Marquer un rendez-vous comme terminé
  terminerRendezVous(id: number): Observable<ApiResponse<RendezVous>> {
    return this.apiService.post<RendezVous>(`/rendez-vous/${id}/terminer`, {});
  }
}
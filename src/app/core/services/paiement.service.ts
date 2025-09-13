import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from './api.service';
import { Paiement } from '../../shared/models/paiement.model';
import { ApiResponse, PaginatedResponse } from '../../shared/models/api.model';

@Injectable({
  providedIn: 'root'
})
export class PaiementService {
  
  constructor(private apiService: ApiService) {}

  creerPaiement(rendezVousId: number, methode: string): Observable<ApiResponse<any>> {
    return this.apiService.post<any>('/paiements', {
      rendez_vous_id: rendezVousId,
      methode
    });
  }

  confirmerPaiement(paiementId: number): Observable<ApiResponse<any>> {
    return this.apiService.post<any>(`/paiements/${paiementId}/confirmer`, {});
  }

  historique(): Observable<PaginatedResponse<Paiement>> {
    return this.apiService.getPaginated<Paiement>('/paiements/historique');
  }
}
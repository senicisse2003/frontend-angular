import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from './api.service';
import { Patient } from '../../shared/models/user.model';
import { RendezVous } from '../../shared/models/rdv.model';
import { ApiResponse, PaginatedResponse } from '../../shared/models/api.model';

@Injectable({
  providedIn: 'root'
})
export class PatientService {
  
  constructor(private apiService: ApiService) {}

  updateProfil(data: Partial<Patient>): Observable<ApiResponse<Patient>> {
    return this.apiService.put<Patient>('/patient/profil', data);
  }

  mesRendezVous(page: number = 1): Observable<PaginatedResponse<RendezVous>> {
    return this.apiService.getPaginated<RendezVous>('/patient/rendez-vous', { page });
  }

  statistiques(): Observable<ApiResponse<any>> {
    return this.apiService.get<any>('/patient/statistiques');
  }
}
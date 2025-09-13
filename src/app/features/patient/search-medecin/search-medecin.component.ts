import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

import { MedecinService } from '../../../core/services/medecin.service';
import { ApiService } from '../../../core/services/api.service';
import { Medecin, Specialite } from '../../../shared/models/user.model';

@Component({
  selector: 'app-search-medecin',
  templateUrl: './search-medecin.component.html',
  styleUrls: ['./search-medecin.component.css']
})
export class SearchMedecinComponent implements OnInit {
  searchForm: FormGroup;
  medecins: Medecin[] = [];
  specialites: Specialite[] = [];
  isLoading = false;
  currentPage = 1;
  totalPages = 1;
  totalResults = 0;
  showFilters = false;

  constructor(
    private formBuilder: FormBuilder,
    private medecinService: MedecinService,
    private apiService: ApiService,
    private router: Router
  ) {
    this.searchForm = this.formBuilder.group({
      search: [''],
      specialite_id: [''],
      ville: [''],
      prix_min: [''],
      prix_max: [''],
      experience_min: ['']
    });
  }

  ngOnInit(): void {
    this.loadSpecialites();
    this.loadMedecins();
    this.setupSearchSubscriptions();
  }

  private loadSpecialites(): void {
    this.apiService.get<Specialite[]>('/specialites').subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.specialites = response.data;
        }
      },
      error: (error) => {
        console.error('Erreur lors du chargement des spécialités:', error);
      }
    });
  }

  private loadMedecins(page: number = 1): void {
    this.isLoading = true;
    
    const filters = {
      ...this.searchForm.value,
      page
    };

    // Nettoyer les filtres vides
    Object.keys(filters).forEach(key => {
      if (!filters[key]) {
        delete filters[key];
      }
    });

    this.medecinService.getMedecins(filters).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.medecins = response.data.data;
          this.currentPage = response.data.current_page;
          this.totalPages = response.data.last_page;
          this.totalResults = response.data.total;
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des médecins:', error);
        this.isLoading = false;
      }
    });
  }

  private setupSearchSubscriptions(): void {
    this.searchForm.get('search')?.valueChanges
      .pipe(
        debounceTime(500),
        distinctUntilChanged()
      )
      .subscribe(() => {
        this.currentPage = 1;
        this.loadMedecins(1);
      });
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.loadMedecins(1);
  }

  onPageChange(page: number): void {
    this.loadMedecins(page);
  }

  toggleFilters(): void {
    this.showFilters = !this.showFilters;
  }

  clearFilters(): void {
    this.searchForm.reset();
    this.loadMedecins(1);
  }

  prendreRdv(medecin: Medecin): void {
    this.router.navigate(['/patient/prendre-rdv', medecin.id]);
  }

  voirProfil(medecin: Medecin): void {
    // Implémenter la modal ou page de détail
    console.log('Voir profil:', medecin);
  }

  getStars(rating: number = 4.5): number[] {
    return Array(5).fill(0).map((_, i) => i < Math.floor(rating) ? 1 : 0);
  }

  getMedecinPhoto(medecin: Medecin): string {
    // Retourner une URL de photo ou une photo par défaut
    return 'assets/images/default-doctor.png';
  }

  getSpecialiteIcon(specialiteNom: string): string {
    const icons: { [key: string]: string } = {
      'Médecine Générale': 'local_hospital',
      'Cardiologie': 'favorite',
      'Dermatologie': 'healing',
      'Pédiatrie': 'child_care',
      'Gynécologie': 'pregnant_woman',
      'Ophtalmologie': 'visibility',
      'ORL': 'hearing',
      'Neurologie': 'psychology',
      'Psychiatrie': 'psychology_alt',
      'Dentaire': 'dentistry'
    };
    return icons[specialiteNom] || 'medical_services';
  }
}
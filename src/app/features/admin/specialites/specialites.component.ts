import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatSnackBar } from '@angular/material/snack-bar';

import { ApiService } from '../../../core/services/api.service';
import { Specialite } from '../../../shared/models/user.model';

@Component({
  selector: 'app-specialites',
  templateUrl: './specialites.component.html',
  styleUrls: ['./specialites.component.css']
})
export class SpecialitesComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns: string[] = ['icone', 'nom', 'description', 'prix_consultation', 'medecins_count', 'active', 'actions'];
  dataSource = new MatTableDataSource<any>();
  
  specialiteForm: FormGroup;
  isLoading = true;
  isEditing = false;
  editingId: number | null = null;

  icones = [
    { value: 'local_hospital', label: 'Hôpital', icon: 'local_hospital' },
    { value: 'favorite', label: 'Cœur', icon: 'favorite' },
    { value: 'healing', label: 'Guérison', icon: 'healing' },
    { value: 'child_care', label: 'Enfant', icon: 'child_care' },
    { value: 'pregnant_woman', label: 'Grossesse', icon: 'pregnant_woman' },
    { value: 'visibility', label: 'Œil', icon: 'visibility' },
    { value: 'hearing', label: 'Oreille', icon: 'hearing' },
    { value: 'psychology', label: 'Cerveau', icon: 'psychology' },
    { value: 'medical_services', label: 'Médical', icon: 'medical_services' },
    { value: 'medication', label: 'Médicament', icon: 'medication' }
  ];

  constructor(
    private formBuilder: FormBuilder,
    private apiService: ApiService,
    private snackBar: MatSnackBar
  ) {
    this.specialiteForm = this.formBuilder.group({
      nom: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      icone: ['medical_services', [Validators.required]],
      prix_consultation: [25000, [Validators.required, Validators.min(1000)]],
      active: [true]
    });
  }

  ngOnInit(): void {
    this.loadSpecialites();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    
    // Configuration du filtrage
    this.dataSource.filterPredicate = (data: any, filter: string) => {
      const transformedFilter = filter.trim().toLowerCase();
      return data.nom.toLowerCase().includes(transformedFilter) ||
             (data.description && data.description.toLowerCase().includes(transformedFilter));
    };
  }

  private loadSpecialites(): void {
    this.isLoading = true;
    
    this.apiService.get<any>('/admin/specialites').subscribe({
      next: (response) => {
        console.log('Réponse API spécialités:', response);
        this.handleSpecialitesResponse(response);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des spécialités:', error);
        // Fallback sur l'endpoint générique
        this.apiService.get<any>('/specialites').subscribe({
          next: (response) => {
            this.handleSpecialitesResponse(response);
          },
          error: (fallbackError) => {
            console.error('Erreur fallback spécialités:', fallbackError);
            this.showError('Erreur lors du chargement des spécialités');
            this.isLoading = false;
          }
        });
      }
    });
  }

  private handleSpecialitesResponse(response: any): void {
    if (response.success) {
      let specialites: any[] = [];
      
      // Gérer différents formats de réponse
      if (Array.isArray(response.data)) {
        specialites = response.data;
      } else if (response.data && Array.isArray(response.data.data)) {
        specialites = response.data.data;
      } else if (response.data) {
        specialites = [response.data];
      }
      
      // Ajouter des données simulées pour medecins_count si pas présent
      specialites = specialites.map((specialite: any) => ({
        ...specialite,
        medecins_count: specialite.medecins_count || 0
      }));
      
      this.dataSource.data = specialites;
      console.log('Spécialités chargées:', specialites.length);
    } else {
      this.showError('Erreur lors du chargement des spécialités');
    }
    
    this.isLoading = false;
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();

    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  onSubmit(): void {
    if (!this.specialiteForm.valid) {
      this.markFormGroupTouched();
      return;
    }

    const formData = this.specialiteForm.value;
    console.log('Données du formulaire:', formData);

    if (this.isEditing && this.editingId) {
      this.updateSpecialite(this.editingId, formData);
    } else {
      this.createSpecialite(formData);
    }
  }

  private createSpecialite(data: any): void {
    console.log('Création spécialité:', data);
    
    this.apiService.post<any>('/admin/specialites', data).subscribe({
      next: (response) => {
        console.log('Réponse création:', response);
        
        if (response.success) {
          this.showSuccess('Spécialité créée avec succès');
          this.resetForm();
          this.loadSpecialites();
        } else {
          this.showError(response.message || 'Erreur lors de la création');
        }
      },
      error: (error) => {
        console.error('Erreur création spécialité:', error);
        this.handleApiError(error, 'Erreur lors de la création de la spécialité');
      }
    });
  }

  private updateSpecialite(id: number, data: any): void {
    console.log('Mise à jour spécialité:', id, data);
    
    this.apiService.put<any>(`/admin/specialites/${id}`, data).subscribe({
      next: (response) => {
        if (response.success) {
          this.showSuccess('Spécialité mise à jour avec succès');
          this.resetForm();
          this.loadSpecialites();
        } else {
          this.showError(response.message || 'Erreur lors de la mise à jour');
        }
      },
      error: (error) => {
        console.error('Erreur mise à jour:', error);
        this.handleApiError(error, 'Erreur lors de la mise à jour');
      }
    });
  }

  modifierSpecialite(specialite: any): void {
    this.isEditing = true;
    this.editingId = specialite.id;
    
    this.specialiteForm.patchValue({
      nom: specialite.nom,
      description: specialite.description || '',
      icone: specialite.icone || 'medical_services',
      prix_consultation: specialite.prix_consultation || 25000,
      active: specialite.active !== false
    });

    // Scroll vers le formulaire
    document.querySelector('.form-card')?.scrollIntoView({ behavior: 'smooth' });
  }

  supprimerSpecialite(specialite: any): void {
    if (specialite.medecins_count > 0) {
      this.showError('Impossible de supprimer une spécialité avec des médecins associés');
      return;
    }

    const message = `Êtes-vous sûr de vouloir supprimer la spécialité "${specialite.nom}" ?\n\nCette action est irréversible.`;
    
    if (confirm(message)) {
      this.apiService.delete(`/admin/specialites/${specialite.id}`).subscribe({
        next: (response) => {
          if (response.success) {
            this.showSuccess('Spécialité supprimée avec succès');
            this.loadSpecialites();
          } else {
            this.showError('Erreur lors de la suppression');
          }
        },
        error: (error) => {
          console.error('Erreur suppression:', error);
          this.handleApiError(error, 'Erreur lors de la suppression');
        }
      });
    }
  }

  toggleStatutSpecialite(specialite: any): void {
    const nouvelleValeur = !specialite.active;
    const action = nouvelleValeur ? 'activée' : 'désactivée';
    
    const updateData = {
      ...specialite,
      active: nouvelleValeur
    };
    
    this.apiService.put(`/admin/specialites/${specialite.id}`, updateData).subscribe({
      next: (response) => {
        if (response.success) {
          specialite.active = nouvelleValeur;
          this.showSuccess(`Spécialité ${action}`);
        } else {
          this.showError('Erreur lors de la modification du statut');
        }
      },
      error: (error) => {
        console.error('Erreur toggle statut:', error);
        this.handleApiError(error, 'Erreur lors de la modification du statut');
      }
    });
  }

  resetForm(): void {
    this.specialiteForm.reset({
      nom: '',
      description: '',
      icone: 'medical_services',
      prix_consultation: 25000,
      active: true
    });
    
    this.isEditing = false;
    this.editingId = null;
  }

  getIconeInfo(icone: string): any {
    return this.icones.find(i => i.value === icone) || this.icones[0];
  }

  private markFormGroupTouched(): void {
    Object.keys(this.specialiteForm.controls).forEach(key => {
      const control = this.specialiteForm.get(key);
      control?.markAsTouched();
    });
  }

  private handleApiError(error: any, defaultMessage: string): void {
    let errorMessage = defaultMessage;
    
    if (error.error) {
      if (typeof error.error === 'string') {
        errorMessage = error.error;
      } else if (error.error.message) {
        errorMessage = error.error.message;
      } else if (error.error.errors) {
        const validationErrors = Object.values(error.error.errors).flat();
        errorMessage = validationErrors.join(', ');
      }
    }
    
    this.showError(errorMessage);
  }

  // Méthodes utilitaires pour les notifications
  private showSuccess(message: string): void {
    this.snackBar.open(message, 'Fermer', {
      duration: 5000,
      panelClass: ['success-snackbar']
    });
  }

  private showError(message: string): void {
    this.snackBar.open(message, 'Fermer', {
      duration: 7000,
      panelClass: ['error-snackbar']
    });
  }

  private showInfo(message: string): void {
    this.snackBar.open(message, 'Fermer', {
      duration: 4000,
      panelClass: ['info-snackbar']
    });
  }
}
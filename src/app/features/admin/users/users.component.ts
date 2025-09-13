import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';

import { ApiService } from '../../../core/services/api.service';
import { User } from '../../../shared/models/user.model';

@Component({
  selector: 'app-users',
  templateUrl: './users.component.html',
  styleUrls: ['./users.component.css']
})
export class UsersComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns: string[] = ['avatar', 'nom', 'email', 'role', 'statut', 'created_at', 'actions'];
  dataSource = new MatTableDataSource<User>();
  
  selectedRole = '';
  selectedStatut = '';
  isLoading = true;
  showUserForm = false;
  isEditing = false;
  editingUserId: number | null = null;

  userForm: FormGroup;
  specialites: any[] = [];

  roleOptions = [
    { value: '', label: 'Tous les rôles' },
    { value: 'patient', label: 'Patients' },
    { value: 'medecin', label: 'Médecins' },
    { value: 'admin', label: 'Administrateurs' }
  ];

  statutOptions = [
    { value: '', label: 'Tous les statuts' },
    { value: 'actif', label: 'Actif' },
    { value: 'inactif', label: 'Inactif' },
    { value: 'suspendu', label: 'Suspendu' }
  ];

  constructor(
    private apiService: ApiService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private formBuilder: FormBuilder
  ) {
    this.userForm = this.createUserForm();
  }

  ngOnInit(): void {
    this.loadUsers();
    this.loadSpecialites();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  private createUserForm(): FormGroup {
    return this.formBuilder.group({
      nom: ['', [Validators.required, Validators.minLength(2)]],
      prenom: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      telephone: [''],
      adresse: [''],
      role: ['patient', [Validators.required]],
      
      // Champs patient
      date_naissance: [''],
      sexe: [''],
      profession: [''],
      mutuelle: [''],
      
      // Champs médecin
      specialite_id: [''],
      numero_ordre: [''],
      experience_annees: [0],
      prix_consultation: [25000],
      cabinet_nom: [''],
      cabinet_adresse: ['']
    });
  }

  private loadUsers(): void {
    this.isLoading = true;
    
    const filters: any = {};
    if (this.selectedRole) filters.role = this.selectedRole;
    if (this.selectedStatut) filters.statut = this.selectedStatut;

    this.apiService.get<any>('/admin/utilisateurs', filters).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.dataSource.data = response.data.data || response.data;
        } else {
          this.showError('Erreur lors du chargement des utilisateurs');
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des utilisateurs:', error);
        this.showError('Erreur lors du chargement des utilisateurs');
        this.isLoading = false;
      }
    });
  }

  private loadSpecialites(): void {
    this.apiService.get<any>('/specialites').subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.specialites = response.data;
        }
      },
      error: (error) => {
        console.error('Erreur chargement spécialités:', error);
      }
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  onFiltersChange(): void {
    this.loadUsers();
  }

  ajouterUtilisateur(): void {
    this.isEditing = false;
    this.editingUserId = null;
    this.userForm.reset(this.getDefaultFormValues());
    this.showUserForm = true;
  }

  modifierUtilisateur(user: User): void {
    this.isEditing = true;
    this.editingUserId = user.id;
    this.populateForm(user);
    this.showUserForm = true;
  }

  private populateForm(user: User): void {
    this.userForm.patchValue({
      nom: user.nom,
      prenom: user.prenom,
      email: user.email,
      telephone: user.telephone,
      adresse: user.adresse,
      role: user.role,
      
      // Champs patient
      date_naissance: user.patient?.date_naissance,
      sexe: user.patient?.sexe,
      profession: user.patient?.profession,
      mutuelle: user.patient?.mutuelle,
      
      // Champs médecin
      specialite_id: user.medecin?.specialite_id,
      numero_ordre: user.medecin?.numero_ordre,
      experience_annees: user.medecin?.experience_annees,
      prix_consultation: user.medecin?.prix_consultation,
      cabinet_nom: user.medecin?.cabinet_nom,
      cabinet_adresse: user.medecin?.cabinet_adresse
    });

    // Remove password requirement for editing
    this.userForm.get('password')?.clearValidators();
    this.userForm.get('password')?.updateValueAndValidity();
  }

  private getDefaultFormValues(): any {
    return {
      nom: '',
      prenom: '',
      email: '',
      password: '',
      telephone: '',
      adresse: '',
      role: 'patient',
      date_naissance: '',
      sexe: '',
      profession: '',
      mutuelle: '',
      specialite_id: '',
      numero_ordre: '',
      experience_annees: 0,
      prix_consultation: 25000,
      cabinet_nom: '',
      cabinet_adresse: ''
    };
  }

  onSubmitUser(): void {
    if (!this.userForm.valid) {
      this.markFormGroupTouched(this.userForm);
      return;
    }

    const formData = { ...this.userForm.value };
    
    // Remove empty fields
    Object.keys(formData).forEach(key => {
      if (formData[key] === '' || formData[key] === null) {
        delete formData[key];
      }
    });

    if (this.isEditing && this.editingUserId) {
      this.updateUser(this.editingUserId, formData);
    } else {
      this.createUser(formData);
    }
  }

  private createUser(data: any): void {
    this.apiService.post<any>('/admin/utilisateurs', data).subscribe({
      next: (response) => {
        if (response.success) {
          this.showSuccess('Utilisateur créé avec succès');
          this.closeUserForm();
          this.loadUsers();
        } else {
          this.showError(response.message || 'Erreur lors de la création');
        }
      },
      error: (error) => {
        console.error('Erreur création utilisateur:', error);
        this.handleApiError(error, 'Erreur lors de la création de l\'utilisateur');
      }
    });
  }

  private updateUser(id: number, data: any): void {
    this.apiService.put<any>(`/admin/utilisateurs/${id}`, data).subscribe({
      next: (response) => {
        if (response.success) {
          this.showSuccess('Utilisateur mis à jour avec succès');
          this.closeUserForm();
          this.loadUsers();
        } else {
          this.showError(response.message || 'Erreur lors de la mise à jour');
        }
      },
      error: (error) => {
        console.error('Erreur mise à jour utilisateur:', error);
        this.handleApiError(error, 'Erreur lors de la mise à jour');
      }
    });
  }

  toggleStatutUtilisateur(user: User): void {
    const nouveauStatut = user.statut === 'actif' ? 'inactif' : 'actif';
    
    this.apiService.put(`/admin/utilisateurs/${user.id}/statut`, { statut: nouveauStatut }).subscribe({
      next: (response) => {
        if (response.success) {
          user.statut = nouveauStatut;
          this.showSuccess(`Utilisateur ${nouveauStatut}`);
        } else {
          this.showError('Erreur lors de la modification du statut');
        }
      },
      error: (error) => {
        console.error('Erreur toggle statut:', error);
        this.showError('Erreur lors de la modification du statut');
      }
    });
  }

  supprimerUtilisateur(user: User): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur ${user.prenom} ${user.nom} ?`)) {
      this.apiService.delete(`/admin/utilisateurs/${user.id}`).subscribe({
        next: (response) => {
          if (response.success) {
            this.loadUsers();
            this.showSuccess('Utilisateur supprimé avec succès');
          } else {
            this.showError('Erreur lors de la suppression');
          }
        },
        error: (error) => {
          console.error('Erreur suppression utilisateur:', error);
          this.showError('Erreur lors de la suppression');
        }
      });
    }
  }

  closeUserForm(): void {
    this.showUserForm = false;
    this.isEditing = false;
    this.editingUserId = null;
    this.userForm.reset(this.getDefaultFormValues());
    
    // Restore password requirement
    this.userForm.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
    this.userForm.get('password')?.updateValueAndValidity();
  }

  exporterUtilisateurs(): void {
    console.log('Export des utilisateurs');
    // Implémenter l'export en CSV/Excel
  }

  getUserAvatar(user: User): string {
    return `https://ui-avatars.com/api/?name=${user.prenom}+${user.nom}&background=3f51b5&color=fff`;
  }

  getRoleBadgeClass(role: string): string {
    switch (role) {
      case 'patient': return 'role-patient';
      case 'medecin': return 'role-medecin';
      case 'admin': return 'role-admin';
      default: return 'role-default';
    }
  }

  getStatutBadgeClass(statut: string): string {
    switch (statut) {
      case 'actif': return 'statut-actif';
      case 'inactif': return 'statut-inactif';
      case 'suspendu': return 'statut-suspendu';
      default: return 'statut-default';
    }
  }

  get isPatient(): boolean {
    return this.userForm.get('role')?.value === 'patient';
  }

  get isMedecin(): boolean {
    return this.userForm.get('role')?.value === 'medecin';
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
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
}
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';

import { MedecinService } from '../../../core/services/medecin.service';
import { AuthService } from '../../../core/auth/auth.service';
import { User, Medecin } from '../../../shared/models/user.model';

interface JourSemaine {
  nom: string;
  code: string;
  active: boolean;
}

@Component({
  selector: 'app-disponibilites',
  templateUrl: './disponibilites.component.html',
  styleUrls: ['./disponibilites.component.css']
})
export class DisponibilitesComponent implements OnInit {
  disponibilitesForm: FormGroup;
  medecin: Medecin | null = null;
  isLoading = false;
  isSaving = false;

  joursSemaine: JourSemaine[] = [
    { nom: 'Lundi', code: 'lundi', active: true },
    { nom: 'Mardi', code: 'mardi', active: true },
    { nom: 'Mercredi', code: 'mercredi', active: true },
    { nom: 'Jeudi', code: 'jeudi', active: true },
    { nom: 'Vendredi', code: 'vendredi', active: true },
    { nom: 'Samedi', code: 'samedi', active: false },
    { nom: 'Dimanche', code: 'dimanche', active: false }
  ];

  heures = [
    '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
    '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
    '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
    '17:00', '17:30', '18:00', '18:30', '19:00', '19:30'
  ];

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private medecinService: MedecinService,
    private snackBar: MatSnackBar
  ) {
    this.disponibilitesForm = this.formBuilder.group({
      duree_consultation: [30, [Validators.required, Validators.min(15), Validators.max(120)]],
      horaires_travail: this.formBuilder.array([])
    });
  }

  ngOnInit(): void {
    this.loadMedecinData();
  }

  private loadMedecinData(): void {
    this.isLoading = true;
    
    this.authService.currentUser$.subscribe(user => {
      if (user?.medecin) {
        this.medecin = user.medecin;
        this.initializeForm();
      }
      this.isLoading = false;
    });
  }

  private initializeForm(): void {
    if (!this.medecin) return;

    // Remplir la durée de consultation
    this.disponibilitesForm.patchValue({
      duree_consultation: this.medecin.duree_consultation || 30
    });

    // Initialiser les horaires de travail
    const horairesArray = this.disponibilitesForm.get('horaires_travail') as FormArray;
    horairesArray.clear();

    this.joursSemaine.forEach(jour => {
      const horairesExistants = this.medecin?.horaires_travail || {};
      const horaireJour = horairesExistants[jour.code];
      
      // Déterminer si le jour est actif
      const isActive = horaireJour && horaireJour.debut && horaireJour.fin;
      
      const jourGroup = this.formBuilder.group({
        jour: [jour.code],
        nom_jour: [jour.nom],
        active: [isActive],
        debut: [horaireJour?.debut || '09:00', Validators.required],
        fin: [horaireJour?.fin || '17:00', Validators.required]
      });

      horairesArray.push(jourGroup);
    });
  }

  get horairesArray(): FormArray {
    return this.disponibilitesForm.get('horaires_travail') as FormArray;
  }

  onJourToggle(index: number): void {
    const jourControl = this.horairesArray.at(index);
    const isActive = jourControl.get('active')?.value;
    
    if (isActive) {
      jourControl.get('debut')?.setValidators(Validators.required);
      jourControl.get('fin')?.setValidators(Validators.required);
    } else {
      jourControl.get('debut')?.clearValidators();
      jourControl.get('fin')?.clearValidators();
    }
    
    jourControl.get('debut')?.updateValueAndValidity();
    jourControl.get('fin')?.updateValueAndValidity();
  }

  validateHoraires(index: number): boolean {
    const jourControl = this.horairesArray.at(index);
    const debut = jourControl.get('debut')?.value;
    const fin = jourControl.get('fin')?.value;
    const isActive = jourControl.get('active')?.value;

    if (!isActive) return true;

    if (debut && fin) {
      return debut < fin;
    }
    return false;
  }

  onSubmit(): void {
    if (this.disponibilitesForm.valid && !this.isSaving) {
      this.isSaving = true;

      // Préparer les données
      const formValue = this.disponibilitesForm.value;
      const horairesData: any = {};

      // Construire les horaires seulement pour les jours actifs
      formValue.horaires_travail.forEach((jour: any) => {
        if (jour.active && jour.debut && jour.fin) {
          horairesData[jour.jour] = {
            debut: jour.debut,
            fin: jour.fin
          };
        }
      });

      const updateData = {
        duree_consultation: formValue.duree_consultation,
        horaires_travail: horairesData
      };

      console.log('Données à envoyer:', updateData);

      // UTILISER LA NOUVELLE MÉTHODE updateDisponibilites au lieu d'updateProfil
      this.medecinService.updateDisponibilites(updateData).subscribe({
        next: (response) => {
          console.log('Réponse du serveur:', response);
          
          if (response.success) {
            this.snackBar.open('Disponibilités mises à jour avec succès', 'Fermer', {
              duration: 5000,
              panelClass: ['success-snackbar']
            });
            
            // Mettre à jour les données localement
            if (this.medecin) {
              this.medecin.duree_consultation = updateData.duree_consultation;
              this.medecin.horaires_travail = updateData.horaires_travail;
            }
          } else {
            this.snackBar.open(response.message || 'Erreur lors de la mise à jour', 'Fermer', {
              duration: 5000,
              panelClass: ['error-snackbar']
            });
          }
          this.isSaving = false;
        },
        error: (error) => {
          console.error('Erreur lors de la mise à jour des disponibilités:', error);
          
          let errorMessage = 'Erreur lors de la mise à jour';
          
          if (error.error?.message) {
            errorMessage = error.error.message;
          } else if (error.error?.errors) {
            // Afficher les erreurs de validation
            const errors = Object.values(error.error.errors).flat();
            errorMessage = errors.join(', ');
          } else if (error.message) {
            errorMessage = error.message;
          }

          this.snackBar.open(errorMessage, 'Fermer', {
            duration: 7000,
            panelClass: ['error-snackbar']
          });
          
          this.isSaving = false;
        }
      });
    } else {
      // Afficher les erreurs de validation du formulaire
      this.markFormGroupTouched(this.disponibilitesForm);
      
      this.snackBar.open('Veuillez corriger les erreurs dans le formulaire', 'Fermer', {
        duration: 5000,
        panelClass: ['warning-snackbar']
      });
    }
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(field => {
      const control = formGroup.get(field);
      if (control) {
        control.markAsTouched({ onlySelf: true });
        
        if (control instanceof FormGroup) {
          this.markFormGroupTouched(control);
        } else if (control instanceof FormArray) {
          control.controls.forEach(arrayControl => {
            if (arrayControl instanceof FormGroup) {
              this.markFormGroupTouched(arrayControl);
            }
          });
        }
      }
    });
  }

  resetForm(): void {
    this.initializeForm();
    this.snackBar.open('Formulaire réinitialisé', 'Fermer', {
      duration: 3000,
      panelClass: ['info-snackbar']
    });
  }

  presetHoraires(type: string): void {
    switch (type) {
      case 'standard':
        // 9h-17h du lundi au vendredi
        this.setHorairesPreset(['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'], '09:00', '17:00');
        break;
      case 'matinal':
        // 8h-16h du lundi au vendredi
        this.setHorairesPreset(['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'], '08:00', '16:00');
        break;
      case 'etendu':
        // 9h-19h du lundi au samedi
        this.setHorairesPreset(['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], '09:00', '19:00');
        break;
    }

    this.snackBar.open(`Horaires ${type} appliqués`, 'Fermer', {
      duration: 3000,
      panelClass: ['info-snackbar']
    });
  }

  private setHorairesPreset(jours: string[], debut: string, fin: string): void {
    const horairesArray = this.disponibilitesForm.get('horaires_travail') as FormArray;

    for (let i = 0; i < horairesArray.length; i++) {
      const jourControl = horairesArray.at(i);
      const jourCode = jourControl.get('jour')?.value;

      if (jours.includes(jourCode)) {
        jourControl.patchValue({
          active: true,
          debut: debut,
          fin: fin
        });
        this.onJourToggle(i); // Mettre à jour les validators
      } else {
        jourControl.patchValue({ active: false });
        this.onJourToggle(i); // Mettre à jour les validators
      }
    }
  }
}
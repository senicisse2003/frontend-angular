import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';

import { MedecinService } from '../../../core/services/medecin.service';
import { RdvService } from '../../../core/services/rdv.service';
import { PaiementService } from '../../../core/services/paiement.service';
import { Medecin } from '../../../shared/models/user.model';
import { CreneauDisponible } from '../../../shared/models/rdv.model';

@Component({
  selector: 'app-prendre-rdv',
  templateUrl: './prendre-rdv.component.html',
  styleUrls: ['./prendre-rdv.component.css']
})
export class PrendreRdvComponent implements OnInit {
  rdvForm: FormGroup;
  selectedMedecin: Medecin | null = null;
  creneauxDisponibles: CreneauDisponible[] = [];
  selectedDate: Date = new Date();
  isLoading = false;
  step = 1;
  maxSteps = 3;

  // Propriétés pour les dates utilisées dans le template
  readonly minDate = new Date();
  readonly today = new Date();

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private medecinService: MedecinService,
    private rdvService: RdvService,
    private paiementService: PaiementService,
    private snackBar: MatSnackBar
  ) {
    this.rdvForm = this.formBuilder.group({
      medecin_id: ['', [Validators.required]],
      date_heure: ['', [Validators.required]],
      motif: [''],
      type_paiement: ['au_cabinet', [Validators.required]]
    });
  }

  ngOnInit(): void {
    const medecinId = this.route.snapshot.paramMap.get('medecinId');
    if (medecinId) {
      this.loadMedecin(+medecinId);
    }
  }

  private loadMedecin(id: number): void {
    this.isLoading = true;
    
    this.medecinService.getMedecin(id).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.selectedMedecin = response.data;
          this.rdvForm.patchValue({ medecin_id: id });
          this.loadCreneaux();
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement du médecin:', error);
        this.isLoading = false;
      }
    });
  }

  private loadCreneaux(): void {
    if (!this.selectedMedecin) return;

    const dateStr = this.selectedDate.toISOString().split('T')[0];
    
    this.medecinService.getCreneauxDisponibles(this.selectedMedecin.id, dateStr).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.creneauxDisponibles = response.data;
        }
      },
      error: (error) => {
        console.error('Erreur lors du chargement des créneaux:', error);
      }
    });
  }

  onDateChange(date: Date): void {
    this.selectedDate = date;
    this.loadCreneaux();
  }

  selectCreneau(creneau: CreneauDisponible): void {
    this.rdvForm.patchValue({
      date_heure: creneau.datetime
    });
    this.nextStep();
  }

  nextStep(): void {
    if (this.step < this.maxSteps) {
      this.step++;
    }
  }

  previousStep(): void {
    if (this.step > 1) {
      this.step--;
    }
  }

  onSubmit(): void {
    if (this.rdvForm.valid && !this.isLoading) {
      this.isLoading = true;
      
      this.rdvService.creerRendezVous(this.rdvForm.value).subscribe({
        next: (response) => {
          if (response.success && response.data) {
            this.snackBar.open('Rendez-vous créé avec succès !', 'Fermer', {
              duration: 5000,
              panelClass: ['success-snackbar']
            });

            // Si paiement en ligne, rediriger vers le paiement
            if (this.rdvForm.value.type_paiement === 'en_ligne') {
              this.processPaiement(response.data.id);
            } else {
              this.router.navigate(['/patient/historique']);
            }
          }
          this.isLoading = false;
        },
        error: (error) => {
          this.isLoading = false;
          const message = error.error?.message || 'Erreur lors de la création du RDV';
          this.snackBar.open(message, 'Fermer', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        }
      });
    }
  }

  private processPaiement(rdvId: number): void {
    // Rediriger vers la page de paiement
    this.router.navigate(['/patient/paiement', rdvId]);
  }

  getMedecinName(): string {
    if (this.selectedMedecin?.user) {
      return `Dr. ${this.selectedMedecin.user.prenom} ${this.selectedMedecin.user.nom}`;
    }
    return '';
  }

  getSelectedDateTime(): string {
    const dateTime = this.rdvForm.get('date_heure')?.value;
    if (dateTime) {
      return new Date(dateTime).toLocaleString('fr-FR');
    }
    return '';
  }
}
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';

import { RdvService } from '../../../core/services/rdv.service';
import { PaiementService } from '../../../core/services/paiement.service';
import { RendezVous } from '../../../shared/models/rdv.model';
import { loadStripe, Stripe } from '@stripe/stripe-js';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-paiement',
  templateUrl: './paiement.component.html',
  styleUrls: ['./paiement.component.css']
})
export class PaiementComponent implements OnInit {
  rdv: RendezVous | null = null;
  paiementForm: FormGroup;
  isLoading = false;
  stripe: Stripe | null = null;
  cardElement: any = null;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private formBuilder: FormBuilder,
    private rdvService: RdvService,
    private paiementService: PaiementService,
    private snackBar: MatSnackBar
  ) {
    this.paiementForm = this.formBuilder.group({
      cardholderName: ['', [Validators.required]]
    });
  }

  async ngOnInit(): Promise<void> {
    const rdvId = this.route.snapshot.paramMap.get('rdvId');
    if (rdvId) {
      await this.loadRendezVous(+rdvId);
      await this.initializeStripe();
    } else {
      this.router.navigate(['/patient/historique']);
    }
  }

  private async loadRendezVous(id: number): Promise<void> {
    this.isLoading = true;
    
    this.rdvService.getRendezVousById(id).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.rdv = response.data;
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement du RDV:', error);
        this.isLoading = false;
        this.router.navigate(['/patient/historique']);
      }
    });
  }

  private async initializeStripe(): Promise<void> {
    this.stripe = await loadStripe(environment.stripePublicKey);
    
    if (this.stripe) {
      const elements = this.stripe.elements();
      this.cardElement = elements.create('card', {
        style: {
          base: {
            fontSize: '16px',
            color: '#424770',
            '::placeholder': {
              color: '#aab7c4',
            },
          },
          invalid: {
            color: '#9e2146',
          },
        },
      });
      
      this.cardElement.mount('#card-element');
    }
  }

  async onSubmit(): Promise<void> {
    if (!this.paiementForm.valid || !this.stripe || !this.cardElement || !this.rdv) {
      return;
    }

    this.isLoading = true;

    // Créer le paiement
    this.paiementService.creerPaiement(this.rdv.id, 'stripe').subscribe({
      next: async (response: any) => {
        if (response.success && response.client_secret) {
          // Confirmer le paiement avec Stripe
          const { error } = await this.stripe!.confirmCardPayment(response.client_secret, {
            payment_method: {
              card: this.cardElement,
              billing_details: {
                name: this.paiementForm.value.cardholderName,
              },
            }
          });

          if (error) {
            this.snackBar.open(error.message || 'Erreur lors du paiement', 'Fermer', {
              duration: 5000,
              panelClass: ['error-snackbar']
            });
          } else {
            // Confirmer le paiement côté serveur
            this.paiementService.confirmerPaiement(response.paiement_id).subscribe({
              next: (confirmResponse) => {
                if (confirmResponse.success) {
                  this.snackBar.open('Paiement réussi !', 'Fermer', {
                    duration: 5000,
                    panelClass: ['success-snackbar']
                  });
                  this.router.navigate(['/patient/historique']);
                }
              }
            });
          }
        }
        this.isLoading = false;
      },
      error: (error) => {
        this.isLoading = false;
        this.snackBar.open('Erreur lors de la création du paiement', 'Fermer', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  getMedecinName(): string {
    if (this.rdv?.medecin?.user) {
      return `Dr. ${this.rdv.medecin.user.prenom} ${this.rdv.medecin.user.nom}`;
    }
    return '';
  }

  retourHistorique(): void {
    this.router.navigate(['/patient/historique']);
  }
}
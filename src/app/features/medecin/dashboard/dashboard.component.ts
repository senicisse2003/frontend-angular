import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/auth/auth.service';
import { MedecinService } from '../../../core/services/medecin.service';
import { RdvService } from '../../../core/services/rdv.service';
import { User, Medecin } from '../../../shared/models/user.model';
import { RendezVous } from '../../../shared/models/rdv.model';

@Component({
  selector: 'app-medecin-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class MedecinDashboardComponent implements OnInit {
  user: User | null = null;
  medecin: Medecin | null = null;
  statistiques: any = {};
  prochainRdv: RendezVous[] = [];
  rdvEnAttente: RendezVous[] = [];
  isLoading = true;

  constructor(
    private authService: AuthService,
    private medecinService: MedecinService,
    private rdvService: RdvService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUserData();
    this.loadStatistiques();
    this.loadProchainRdv();
  }

  private loadUserData(): void {
    this.authService.currentUser$.subscribe(user => {
      this.user = user;
      this.medecin = user?.medecin || null;
    });
  }

  private loadStatistiques(): void {
    this.medecinService.statistiques().subscribe({
      next: (response) => {
        if (response.success) {
          this.statistiques = response.data;
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des statistiques:', error);
        this.isLoading = false;
      }
    });
  }

  private loadProchainRdv(): void {
    this.rdvService.getRendezVous().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          const allRdv: RendezVous[] = response.data.data;
          
          // RDV à venir - correction du typage
          this.prochainRdv = allRdv
            .filter((rdv: RendezVous) => new Date(rdv.date_heure) > new Date() && rdv.statut === 'confirme')
            .sort((a: RendezVous, b: RendezVous) => new Date(a.date_heure).getTime() - new Date(b.date_heure).getTime())
            .slice(0, 3);
          
          // RDV en attente - correction du typage
          this.rdvEnAttente = allRdv
            .filter((rdv: RendezVous) => rdv.statut === 'en_attente')
            .slice(0, 5);
        }
      },
      error: (error) => {
        console.error('Erreur lors du chargement des RDV:', error);
      }
    });
  }

  confirmerRdv(rdv: RendezVous): void {
    this.rdvService.confirmerRendezVous(rdv.id).subscribe({
      next: (response) => {
        if (response.success) {
          this.loadProchainRdv(); // Recharger la liste
        }
      },
      error: (error) => {
        console.error('Erreur lors de la confirmation:', error);
      }
    });
  }

  annulerRdv(rdv: RendezVous): void {
    this.rdvService.annulerRendezVous(rdv.id).subscribe({
      next: (response) => {
        if (response.success) {
          this.loadProchainRdv(); // Recharger la liste
        }
      },
      error: (error) => {
        console.error('Erreur lors de l\'annulation:', error);
      }
    });
  }

  toggleDisponibilite(): void {
    const nouvelleDisponibilite = !this.medecin?.disponible;
    
    this.medecinService.updateDisponibilite(nouvelleDisponibilite).subscribe({
      next: (response) => {
        if (response.success) {
          if (this.medecin) {
            this.medecin.disponible = nouvelleDisponibilite;
          }
        }
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour:', error);
      }
    });
  }

  navigateToRdvList(): void {
    this.router.navigate(['/medecin/rdv-list']);
  }

  navigateToDisponibilites(): void {
    this.router.navigate(['/medecin/disponibilites']);
  }

  getUserName(): string {
    return this.user ? `Dr. ${this.user.prenom} ${this.user.nom}` : '';
  }

  getStatutBadgeClass(statut: string): string {
    switch (statut) {
      case 'confirme': return 'statut-confirme';
      case 'en_attente': return 'statut-attente';
      case 'annule': return 'statut-annule';
      case 'termine': return 'statut-termine';
      default: return 'statut-default';
    }
  }
}
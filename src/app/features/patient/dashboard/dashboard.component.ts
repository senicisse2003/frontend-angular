import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

import { AuthService } from '../../../core/auth/auth.service';
import { PatientService } from '../../../core/services/patient.service';
import { User, Patient } from '../../../shared/models/user.model';
import { RendezVous } from '../../../shared/models/rdv.model';

@Component({
  selector: 'app-patient-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class PatientDashboardComponent implements OnInit {
  user: User | null = null;
  patient: Patient | null = null;
  prochainRdv: RendezVous | null = null;
  statistiques: any = {};
  recentRdv: RendezVous[] = [];
  isLoading = true;

  constructor(
    private authService: AuthService,
    private patientService: PatientService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUserData();
    this.loadStatistiques();
    this.loadRecentRdv();
  }

  private loadUserData(): void {
    this.authService.currentUser$.subscribe(user => {
      this.user = user;
      this.patient = user?.patient || null;
    });
  }

  private loadStatistiques(): void {
    this.patientService.statistiques().subscribe({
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

  private loadRecentRdv(): void {
    this.patientService.mesRendezVous(1).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.recentRdv = response.data.data.slice(0, 3);
          
          // Trouver le prochain RDV
          const prochains = this.recentRdv
            .filter(rdv => new Date(rdv.date_heure) > new Date())
            .sort((a, b) => new Date(a.date_heure).getTime() - new Date(b.date_heure).getTime());
          
          this.prochainRdv = prochains.length > 0 ? prochains[0] : null;
        }
      },
      error: (error) => {
        console.error('Erreur lors du chargement des RDV:', error);
      }
    });
  }

  navigateToSearch(): void {
    this.router.navigate(['/patient/search-medecin']);
  }

  navigateToRdv(): void {
    this.router.navigate(['/patient/prendre-rdv']);
  }

  navigateToHistorique(): void {
    this.router.navigate(['/patient/historique']);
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

  getUserName(): string {
    return this.user ? `${this.user.prenom} ${this.user.nom}` : '';
  }

  getAge(): number | null {
    if (this.patient?.date_naissance) {
      const today = new Date();
      const birthDate = new Date(this.patient.date_naissance);
      let age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
        age--;
      }
      return age;
    }
    return null;
  }
}
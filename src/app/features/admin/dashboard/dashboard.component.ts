import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ChartConfiguration, ChartData } from 'chart.js';

import { AuthService } from '../../../core/auth/auth.service';
import { ApiService } from '../../../core/services/api.service';
import { User } from '../../../shared/models/user.model';

@Component({
  selector: 'app-admin-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class AdminDashboardComponent implements OnInit {
  user: User | null = null;
  statistiques: any = {};
  isLoading = true;

  // Données pour les graphiques
  utilisateursChartData: ChartData<'doughnut'> = {
    labels: [],
    datasets: []
  };

  rdvChartData: ChartData<'bar'> = {
    labels: [],
    datasets: []
  };

  revenusChartData: ChartData<'line'> = {
    labels: [],
    datasets: []
  };

  // Configuration des graphiques
  chartOptions: ChartConfiguration['options'] = {
    responsive: true,
    plugins: {
      legend: {
        position: 'bottom'
      }
    }
  };

  constructor(
    private authService: AuthService,
    private apiService: ApiService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadUserData();
    this.loadStatistiques();
  }

  private loadUserData(): void {
    this.authService.currentUser$.subscribe(user => {
      this.user = user;
    });
  }

  private loadStatistiques(): void {
    this.apiService.get<any>('/admin/dashboard').subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.statistiques = response.data;
          this.prepareChartData();
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des statistiques:', error);
        this.isLoading = false;
      }
    });
  }

  private prepareChartData(): void {
    // Graphique utilisateurs
    this.utilisateursChartData = {
      labels: ['Patients', 'Médecins', 'Admins'],
      datasets: [{
        data: [
          this.statistiques.utilisateurs?.patients || 0,
          this.statistiques.utilisateurs?.medecins || 0,
          this.statistiques.utilisateurs?.total - 
          (this.statistiques.utilisateurs?.patients || 0) - 
          (this.statistiques.utilisateurs?.medecins || 0)
        ],
        backgroundColor: ['#4CAF50', '#2196F3', '#FF9800']
      }]
    };

    // Graphique RDV
    this.rdvChartData = {
      labels: ['Total', 'Confirmés', 'Ce mois', 'Annulés'],
      datasets: [{
        label: 'Rendez-vous',
        data: [
          this.statistiques.rendez_vous?.total || 0,
          this.statistiques.rendez_vous?.confirmes || 0,
          this.statistiques.rendez_vous?.ce_mois || 0,
          this.statistiques.rendez_vous?.annules || 0
        ],
        backgroundColor: ['#3F51B5', '#4CAF50', '#2196F3', '#F44336']
      }]
    };

    // Graphique revenus (exemple avec données simulées)
    this.revenusChartData = {
      labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin'],
      datasets: [{
        label: 'Revenus (FCFA)',
        data: [150000, 180000, 220000, 195000, 240000, 285000],
        borderColor: '#4CAF50',
        backgroundColor: 'rgba(76, 175, 80, 0.1)',
        tension: 0.4
      }]
    };
  }

  navigateToUsers(): void {
    this.router.navigate(['/admin/users']);
  }

  navigateToSpecialites(): void {
    this.router.navigate(['/admin/specialites']);
  }

  navigateToStatistiques(): void {
    this.router.navigate(['/admin/statistiques']);
  }

  getUserName(): string {
    return this.user ? `${this.user.prenom} ${this.user.nom}` : '';
  }
}

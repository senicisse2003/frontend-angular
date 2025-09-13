import { Component, OnInit } from '@angular/core';
import { ChartConfiguration, ChartData, ChartType } from 'chart.js';

import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-statistiques',
  templateUrl: './statistiques.component.html',
  styleUrls: ['./statistiques.component.css']
})
export class StatistiquesComponent implements OnInit {
  isLoading = true;
  selectedPeriode = 'ce_mois';
  statistiques: any = {};

  periodeOptions = [
    { value: 'cette_semaine', label: 'Cette semaine' },
    { value: 'ce_mois', label: 'Ce mois' },
    { value: 'ce_trimestre', label: 'Ce trimestre' },
    { value: 'cette_annee', label: 'Cette année' }
  ];

  // Données des graphiques
  utilisateursChartData: ChartData<'doughnut'> = { labels: [], datasets: [] };
  rdvChartData: ChartData<'bar'> = { labels: [], datasets: [] };
  revenusChartData: ChartData<'line'> = { labels: [], datasets: [] };
  specialitesChartData: ChartData<'polarArea'> = { labels: [], datasets: [] };

  // Configuration des graphiques
  chartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom'
      }
    }
  };

  lineChartOptions: ChartConfiguration['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top'
      }
    },
    scales: {
      y: {
        beginAtZero: true
      }
    }
  };

  constructor(private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadStatistiques();
  }

  private loadStatistiques(): void {
    this.isLoading = true;
    
    this.apiService.get<any>('/admin/dashboard').subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.statistiques = response.data;
          this.prepareChartsData();
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement des statistiques:', error);
        this.isLoading = false;
      }
    });
  }

  private prepareChartsData(): void {
    // Graphique utilisateurs
    this.utilisateursChartData = {
      labels: ['Patients', 'Médecins', 'Administrateurs'],
      datasets: [{
        data: [
          this.statistiques.utilisateurs?.patients || 0,
          this.statistiques.utilisateurs?.medecins || 0,
          (this.statistiques.utilisateurs?.total || 0) - 
          (this.statistiques.utilisateurs?.patients || 0) - 
          (this.statistiques.utilisateurs?.medecins || 0)
        ],
        backgroundColor: ['#4CAF50', '#2196F3', '#FF9800'],
        borderWidth: 2,
        borderColor: '#ffffff'
      }]
    };

    // Graphique RDV
    this.rdvChartData = {
      labels: ['Total', 'Confirmés', 'Ce mois', 'Annulés'],
      datasets: [{
        label: 'Nombre de rendez-vous',
        data: [
          this.statistiques.rendez_vous?.total || 0,
          this.statistiques.rendez_vous?.confirmes || 0,
          this.statistiques.rendez_vous?.ce_mois || 0,
          this.statistiques.rendez_vous?.annules || 0
        ],
        backgroundColor: ['#3F51B5', '#4CAF50', '#2196F3', '#F44336'],
        borderRadius: 4
      }]
    };

    // Graphique revenus (données simulées par mois)
    this.revenusChartData = {
      labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Jul', 'Aoû', 'Sep', 'Oct', 'Nov', 'Déc'],
      datasets: [{
        label: 'Revenus (FCFA)',
        data: [850000, 920000, 1100000, 980000, 1250000, 1180000, 1350000, 1200000, 1400000, 1320000, 1500000, 1650000],
        borderColor: '#4CAF50',
        backgroundColor: 'rgba(76, 175, 80, 0.1)',
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#4CAF50',
        pointBorderColor: '#ffffff',
        pointBorderWidth: 2,
        pointRadius: 6
      }]
    };

    // Graphique spécialités
    if (this.statistiques.specialites_populaires) {
      this.specialitesChartData = {
        labels: this.statistiques.specialites_populaires.map((s: any) => s.nom),
        datasets: [{
          data: this.statistiques.specialites_populaires.map((s: any) => s.medecins_count),
          backgroundColor: [
            '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0',
            '#9966FF', '#FF9F40', '#FF6384', '#C9CBCF',
            '#4BC0C0', '#FF6384'
          ]
        }]
      };
    }
  }

  onPeriodeChange(): void {
    this.loadStatistiques();
  }

  exporterStatistiques(): void {
    console.log('Export des statistiques pour:', this.selectedPeriode);
    // Implémenter l'export en PDF ou Excel
  }
}
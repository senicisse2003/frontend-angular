import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';

import { ApiService } from '../../../core/services/api.service';
import { MedecinService } from '../../../core/services/medecin.service';
import { Paiement } from '../../../shared/models/paiement.model';

@Component({
  selector: 'app-paiements',
  templateUrl: './paiements.component.html',
  styleUrls: ['./paiements.component.css']
})
export class PaiementsComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns: string[] = ['date', 'patient', 'rdv_date', 'montant', 'methode', 'statut'];
  dataSource = new MatTableDataSource<any>();
  
  statistiques: any = {};
  selectedPeriode = 'ce_mois';
  isLoading = true;

  periodeOptions = [
    { value: 'cette_semaine', label: 'Cette semaine' },
    { value: 'ce_mois', label: 'Ce mois' },
    { value: 'ce_trimestre', label: 'Ce trimestre' },
    { value: 'cette_annee', label: 'Cette année' }
  ];

  constructor(
    private apiService: ApiService,
    private medecinService: MedecinService
  ) {}

  ngOnInit(): void {
    this.loadStatistiques();
    this.loadPaiements();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  private loadStatistiques(): void {
    this.medecinService.statistiques().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.statistiques = response.data;
        }
      },
      error: (error) => {
        console.error('Erreur lors du chargement des statistiques:', error);
      }
    });
  }

  private loadPaiements(): void {
    this.isLoading = true;
    
    // Simuler des données de paiements (à remplacer par un vrai endpoint)
    const paiementsSimules = [
      {
        id: 1,
        date: '2024-01-15',
        patient: 'Aminata Diallo',
        rdv_date: '2024-01-15 14:30',
        montant: 45000,
        methode: 'stripe',
        statut: 'reussi'
      },
      {
        id: 2,
        date: '2024-01-14',
        patient: 'Moussa Sow',
        rdv_date: '2024-01-14 10:00',
        montant: 45000,
        methode: 'especes',
        statut: 'reussi'
      },
      {
        id: 3,
        date: '2024-01-12',
        patient: 'Fatou Kane',
        rdv_date: '2024-01-12 16:00',
        montant: 45000,
        methode: 'stripe',
        statut: 'reussi'
      },
      {
        id: 4,
        date: '2024-01-10',
        patient: 'Ibrahima Fall',
        rdv_date: '2024-01-10 09:30',
        montant: 45000,
        methode: 'carte',
        statut: 'en_attente'
      },
      {
        id: 5,
        date: '2024-01-08',
        patient: 'Awa Sarr',
        rdv_date: '2024-01-08 15:30',
        montant: 45000,
        methode: 'stripe',
        statut: 'reussi'
      }
    ];

    setTimeout(() => {
      this.dataSource.data = paiementsSimules;
      this.isLoading = false;
    }, 1000);
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  onPeriodeChange(): void {
    this.loadPaiements();
  }

  getStatutBadgeClass(statut: string): string {
    switch (statut) {
      case 'reussi': return 'badge-success';
      case 'en_attente': return 'badge-warning';
      case 'echoue': return 'badge-error';
      case 'rembourse': return 'badge-info';
      default: return 'badge-default';
    }
  }

  getMethodeBadgeClass(methode: string): string {
    switch (methode) {
      case 'stripe': return 'methode-stripe';
      case 'especes': return 'methode-especes';
      case 'carte': return 'methode-carte';
      case 'virement': return 'methode-virement';
      default: return 'methode-default';
    }
  }

  exporterPaiements(): void {
    // Logique d'export en CSV ou PDF
    console.log('Export des paiements pour la période:', this.selectedPeriode);
  }
}
import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';

import { PatientService } from '../../../core/services/patient.service';
import { RendezVous } from '../../../shared/models/rdv.model';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-historique',
  templateUrl: './historique.component.html',
  styleUrls: ['./historique.component.css']
})
export class HistoriqueComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns: string[] = ['date_heure', 'medecin', 'specialite', 'motif', 'montant', 'statut', 'actions'];
  dataSource = new MatTableDataSource<RendezVous>();
  
  selectedStatut = '';
  isLoading = true;

  statutOptions = [
    { value: '', label: 'Tous les statuts' },
    { value: 'en_attente', label: 'En attente' },
    { value: 'confirme', label: 'Confirmé' },
    { value: 'termine', label: 'Terminé' },
    { value: 'annule', label: 'Annulé' }
  ];

  constructor(
    private patientService: PatientService,
    private apiService: ApiService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadRendezVous();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  private loadRendezVous(): void {
    this.isLoading = true;
    
    this.patientService.mesRendezVous().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.dataSource.data = response.data.data;
        }
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Erreur lors du chargement:', error);
        this.isLoading = false;
      }
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
  }

  filterByStatut(): void {
    if (this.selectedStatut) {
      this.dataSource.filter = this.selectedStatut;
    } else {
      this.dataSource.filter = '';
    }
  }

  annulerRdv(rdv: RendezVous): void {
    if (confirm('Êtes-vous sûr de vouloir annuler ce rendez-vous ?')) {
      // Appel à l'API pour annuler
      console.log('Annulation du RDV:', rdv.id);
      this.loadRendezVous();
    }
  }

  telechargerJustificatif(rdv: RendezVous): void {
    this.apiService.post(`/justificatifs/generer/${rdv.id}`, {}).subscribe({
      next: (response: any) => {
        if (response.success && response.download_url) {
          window.open(response.download_url, '_blank');
        }
      },
      error: (error) => {
        console.error('Erreur lors de la génération:', error);
      }
    });
  }

  getStatutBadgeClass(statut: string): string {
    switch (statut) {
      case 'confirme': return 'badge-confirme';
      case 'en_attente': return 'badge-attente';
      case 'annule': return 'badge-annule';
      case 'termine': return 'badge-termine';
      default: return 'badge-default';
    }
  }

  getMedecinName(rdv: RendezVous): string {
    if (rdv.medecin?.user) {
      return `Dr. ${rdv.medecin.user.prenom} ${rdv.medecin.user.nom}`;
    }
    return 'N/A';
  }

  canCancel(rdv: RendezVous): boolean {
    const rdvDate = new Date(rdv.date_heure);
    const now = new Date();
    const hoursDiff = (rdvDate.getTime() - now.getTime()) / (1000 * 3600);
    
    return rdv.statut === 'en_attente' || (rdv.statut === 'confirme' && hoursDiff > 24);
  }

  canDownloadJustificatif(rdv: RendezVous): boolean {
    return rdv.statut === 'confirme' || rdv.statut === 'termine';
  }
}
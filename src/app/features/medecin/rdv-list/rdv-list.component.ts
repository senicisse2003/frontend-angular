import { Component, OnInit, ViewChild } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatSnackBar } from '@angular/material/snack-bar';

import { RdvService } from '../../../core/services/rdv.service';
import { RendezVous } from '../../../shared/models/rdv.model';

@Component({
  selector: 'app-rdv-list',
  templateUrl: './rdv-list.component.html',
  styleUrls: ['./rdv-list.component.css']
})
export class RdvListComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  displayedColumns: string[] = ['date_heure', 'patient', 'motif', 'montant', 'statut', 'statut_paiement', 'actions'];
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
    private rdvService: RdvService,
    private snackBar: MatSnackBar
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
    
    this.rdvService.getRendezVous().subscribe({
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

  confirmerRdv(rdv: RendezVous): void {
    this.rdvService.confirmerRendezVous(rdv.id).subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open('Rendez-vous confirmé', 'Fermer', {
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.loadRendezVous();
        }
      },
      error: (error) => {
        this.snackBar.open('Erreur lors de la confirmation', 'Fermer', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
      }
    });
  }

  annulerRdv(rdv: RendezVous): void {
    this.rdvService.annulerRendezVous(rdv.id).subscribe({
      next: (response) => {
        if (response.success) {
          this.snackBar.open('Rendez-vous annulé', 'Fermer', {
            duration: 3000,
            panelClass: ['success-snackbar']
          });
          this.loadRendezVous();
        }
      },
      error: (error) => {
        this.snackBar.open('Erreur lors de l\'annulation', 'Fermer', {
          duration: 5000,
          panelClass: ['error-snackbar']
        });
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

  getPaiementBadgeClass(statut: string): string {
    switch (statut) {
      case 'paye': return 'badge-paye';
      case 'en_attente': return 'badge-attente-paiement';
      case 'rembourse': return 'badge-rembourse';
      default: return 'badge-default';
    }
  }

  getPatientName(rdv: RendezVous): string {
    return `${rdv.patient?.user?.prenom || ''} ${rdv.patient?.user?.nom || ''}`.trim();
  }
}
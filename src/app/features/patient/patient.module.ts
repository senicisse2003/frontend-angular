import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router'; // Importez Routes

// Angular Material
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule } from '@angular/material/dialog';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatRadioModule } from '@angular/material/radio';

// Components
import { PatientDashboardComponent } from './dashboard/dashboard.component';
import { SearchMedecinComponent } from './search-medecin/search-medecin.component';
import { PrendreRdvComponent } from './prendre-rdv/prendre-rdv.component';
import { HistoriqueComponent } from './historique/historique.component';
import { PaiementComponent } from './paiement/paiement.component';

// Définir les routes avec le type Routes
const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  { path: 'dashboard', component: PatientDashboardComponent },
  { path: 'search-medecin', component: SearchMedecinComponent },
  { path: 'prendre-rdv', component: PrendreRdvComponent },
  { path: 'prendre-rdv/:medecinId', component: PrendreRdvComponent },
  { path: 'historique', component: HistoriqueComponent },
  { path: 'paiements', component: PaiementComponent }
];

@NgModule({
  declarations: [
    PatientDashboardComponent,
    SearchMedecinComponent,
    PrendreRdvComponent,
    HistoriqueComponent,
    PaiementComponent
  ],
  imports: [
    CommonModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule.forChild(routes),
    
    // Material
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatDatepickerModule,
    MatTableModule,
    MatPaginatorModule,
    MatChipsModule,
    MatDialogModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatExpansionModule,
    MatRadioModule
  ]
})
export class PatientModule { }
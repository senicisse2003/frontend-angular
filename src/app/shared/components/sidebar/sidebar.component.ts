import { Component, OnInit, Input } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/auth/auth.service';
import { User } from '../../models/user.model';

interface MenuItem {
  icon: string;
  label: string;
  route: string;
  roles: string[];
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {
  @Input() isOpen = true;

  user: User | null = null;
  menuItems: MenuItem[] = [];

  private allMenuItems: MenuItem[] = [
    // Patient Menu
    { icon: 'dashboard', label: 'Tableau de Bord', route: '/patient/dashboard', roles: ['patient'] },
    { icon: 'search', label: 'Rechercher un Médecin', route: '/patient/search-medecin', roles: ['patient'] },
    { icon: 'history', label: 'Mes Rendez-vous', route: '/patient/historique', roles: ['patient'] },
    { icon: 'payment', label: 'Mes Paiements', route: '/patient/paiements', roles: ['patient'] },
    
    // Médecin Menu
    { icon: 'dashboard', label: 'Tableau de Bord', route: '/medecin/dashboard', roles: ['medecin'] },
    { icon: 'schedule', label: 'Mes Disponibilités', route: '/medecin/disponibilites', roles: ['medecin'] },
    { icon: 'event_note', label: 'Rendez-vous', route: '/medecin/rdv-list', roles: ['medecin'] },
    { icon: 'account_balance_wallet', label: 'Paiements', route: '/medecin/paiements', roles: ['medecin'] },
    
    // Admin Menu
    { icon: 'dashboard', label: 'Tableau de Bord', route: '/admin/dashboard', roles: ['admin'] },
    { icon: 'people', label: 'Utilisateurs', route: '/admin/users', roles: ['admin'] },
    { icon: 'local_hospital', label: 'Spécialités', route: '/admin/specialites', roles: ['admin'] },
    { icon: 'bar_chart', label: 'Statistiques', route: '/admin/statistiques', roles: ['admin'] }
  ];
  snackBar: any;

  constructor(
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$.subscribe(user => {
      this.user = user;
      this.updateMenuItems();
    });
  }

  private updateMenuItems(): void {
    if (this.user) {
      this.menuItems = this.allMenuItems.filter(item => 
        item.roles.includes(this.user!.role)
      );
    }
  }

  navigateTo(route: string): void {
    this.router.navigate([route]).then(success => {
      if (success) {
        console.log(`Navigation réussie vers: ${route}`);
      } else {
        console.error(`Échec de navigation vers: ${route}`);
      }
    });
  }

  isActiveRoute(route: string): boolean {
    return this.router.url.startsWith(route);
  }

  getUserInitials(): string {
    if (this.user) {
      return `${this.user.prenom.charAt(0)}${this.user.nom.charAt(0)}`.toUpperCase();
    }
    return 'U';
  }

  showHelp(): void {
    this.snackBar.open('Section d\'aide en développement', 'Fermer', {
      duration: 3000
    });
  }

  showContact(): void {
    this.snackBar.open('Contactez-nous: support@medical.com', 'Fermer', {
      duration: 5000
    });
  }
}
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';

import { AuthService } from '../../../core/auth/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent implements OnInit {
  loginForm: FormGroup;
  isLoading = false;
  hidePassword = true;

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.loginForm = this.formBuilder.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]]
    });
  }

  ngOnInit(): void {
    // Rediriger si déjà connecté
    if (this.authService.isAuthenticated()) {
      console.log('Utilisateur déjà connecté, redirection...');
      this.authService.redirectAfterLogin();
    }
  }

  onSubmit(): void {
    if (this.loginForm.valid && !this.isLoading) {
      this.isLoading = true;
      
      console.log('Tentative de connexion avec:', this.loginForm.value);
      
      this.authService.login(this.loginForm.value).subscribe({
        next: (response) => {
          console.log('Réponse login dans component:', response);
          this.isLoading = false;
          
          if (response.success && response.user && response.token) {
            this.snackBar.open('Connexion réussie !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            
            // Attendre un peu que l'utilisateur soit stocké, puis rediriger
            setTimeout(() => {
              console.log('Déclenchement de la redirection...');
              this.authService.redirectAfterLogin();
            }, 100);
          } else {
            this.snackBar.open(response.message || 'Erreur de connexion', 'Fermer', {
              duration: 5000,
              panelClass: ['error-snackbar']
            });
          }
        },
        error: (error) => {
          console.error('Erreur login:', error);
          this.isLoading = false;
          
          let message = 'Erreur de connexion';
          if (error.error?.message) {
            message = error.error.message;
          } else if (error.message) {
            message = error.message;
          }
          
          this.snackBar.open(message, 'Fermer', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        }
      });
    } else {
      console.log('Formulaire invalide:', this.loginForm.errors);
    }
  }

  navigateToRegister(): void {
    this.router.navigate(['/register']);
  }

  // Méthode pour tester la connexion avec les comptes de démo
  loginWithDemo(role: string): void {
    let email = '';
    const password = 'password123';

    switch (role) {
      case 'patient':
        email = 'patient@test.com';
        break;
      case 'medecin':
        email = 'medecin@test.com';
        break;
      case 'admin':
        email = 'admin@medical.com';
        break;
    }

    this.loginForm.patchValue({ email, password });
    this.onSubmit();
  }

  getErrorMessage(field: string): string {
    const control = this.loginForm.get(field);
    if (control?.hasError('required')) {
      return `${field === 'email' ? 'L\'email' : 'Le mot de passe'} est obligatoire`;
    }
    if (control?.hasError('email')) {
      return 'Email invalide';
    }
    if (control?.hasError('minlength')) {
      return 'Le mot de passe doit contenir au moins 6 caractères';
    }
    return '';
  }
}
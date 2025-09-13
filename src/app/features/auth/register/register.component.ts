import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';

import { AuthService } from '../../../core/auth/auth.service';
import { ApiService } from '../../../core/services/api.service';
import { Specialite } from '../../../shared/models/user.model';

@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css']
})
export class RegisterComponent implements OnInit {
  registerForm: FormGroup;
  isLoading = false;
  hidePassword = true;
  hidePasswordConfirm = true;
  specialites: Specialite[] = [];

  constructor(
    private formBuilder: FormBuilder,
    private authService: AuthService,
    private apiService: ApiService,
    private router: Router,
    private snackBar: MatSnackBar
  ) {
    this.registerForm = this.formBuilder.group({
      nom: ['', [Validators.required, Validators.minLength(2)]],
      prenom: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      password_confirmation: ['', [Validators.required]],
      telephone: [''],
      adresse: [''],
      role: ['patient', [Validators.required]],
      
      // Champs patient
      date_naissance: [''],
      sexe: [''],
      
      // Champs médecin
      specialite_id: [''],
      numero_ordre: [''],
      prix_consultation: [0]
    }, {
      validators: this.passwordMatchValidator
    });
  }

  ngOnInit(): void {
    this.loadSpecialites();
    
    // Surveiller les changements de rôle
    this.registerForm.get('role')?.valueChanges.subscribe(role => {
      this.updateValidators(role);
    });
  }

  private loadSpecialites(): void {
    this.apiService.get<Specialite[]>('/specialites').subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.specialites = response.data;
        }
      },
      error: (error) => {
        console.error('Erreur lors du chargement des spécialités:', error);
      }
    });
  }

  private updateValidators(role: string): void {
    const specialiteControl = this.registerForm.get('specialite_id');
    const numeroOrdreControl = this.registerForm.get('numero_ordre');
    
    if (role === 'medecin') {
      specialiteControl?.setValidators([Validators.required]);
      numeroOrdreControl?.setValidators([Validators.required]);
    } else {
      specialiteControl?.clearValidators();
      numeroOrdreControl?.clearValidators();
    }
    
    specialiteControl?.updateValueAndValidity();
    numeroOrdreControl?.updateValueAndValidity();
  }

  private passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const passwordConfirm = form.get('password_confirmation');
    
    if (password && passwordConfirm && password.value !== passwordConfirm.value) {
      return { passwordMismatch: true };
    }
    return null;
  }

  onSubmit(): void {
    if (this.registerForm.valid && !this.isLoading) {
      this.isLoading = true;
      
      this.authService.register(this.registerForm.value).subscribe({
        next: (response) => {
          if (response.success) {
            this.snackBar.open('Inscription réussie !', 'Fermer', {
              duration: 3000,
              panelClass: ['success-snackbar']
            });
            this.authService.redirectAfterLogin();
          }
        },
        error: (error) => {
          this.isLoading = false;
          const message = error.error?.message || 'Erreur lors de l\'inscription';
          this.snackBar.open(message, 'Fermer', {
            duration: 5000,
            panelClass: ['error-snackbar']
          });
        }
      });
    }
  }

  navigateToLogin(): void {
    this.router.navigate(['/login']);
  }

  getErrorMessage(field: string): string {
    const control = this.registerForm.get(field);
    if (control?.hasError('required')) {
      return `Ce champ est obligatoire`;
    }
    if (control?.hasError('email')) {
      return 'Email invalide';
    }
    if (control?.hasError('minlength')) {
      const minLength = control.errors?.['minlength'].requiredLength;
      return `Minimum ${minLength} caractères requis`;
    }
    if (field === 'password_confirmation' && this.registerForm.hasError('passwordMismatch')) {
      return 'Les mots de passe ne correspondent pas';
    }
    return '';
  }

  get isPatient(): boolean {
    return this.registerForm.get('role')?.value === 'patient';
  }

  get isMedecin(): boolean {
    return this.registerForm.get('role')?.value === 'medecin';
  }
}
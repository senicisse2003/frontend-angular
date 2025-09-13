// shared/models/api.model.ts
import { User } from './user.model';

export interface ApiResponse<T = any> {
  paiement_id(paiement_id: any): unknown;
  success: boolean;
  message: string;
  data?: T;
}

// Interface pour la pagination Laravel
export interface PaginatedResponse<T = any> {
  success: boolean;
  message?: string;
  data: {
    data: T[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    from: number;
    to: number;
    prev_page_url?: string;
    next_page_url?: string;
  };
}

// Interface pour la réponse Laravel (format actuel de votre API)
export interface LaravelApiResponse<T = any> {
  success: boolean;
  message: string;
  user?: T;
  token?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  nom: string;
  prenom: string;
  email: string;
  password: string;
  password_confirmation: string;
  role?: 'patient' | 'medecin';
  telephone?: string;
  adresse?: string;
}

export interface LoginResponse {
  user: User;
  token: string;
}

export interface RegisterResponse {
  user: User;
  token: string;
}

export interface RendezVousRequest {
  medecin_id: number;
  date_heure: string;
  motif: string;
  notes?: string;
}
export interface User {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
  adresse?: string;
  role: 'patient' | 'medecin' | 'admin';
  statut: 'actif' | 'inactif' | 'suspendu';
  created_at: string;
  updated_at: string;
  patient?: Patient;
  medecin?: Medecin;
}

export interface Patient {
  id: number;
  user_id: number;
  date_naissance?: string;
  sexe?: 'M' | 'F';
  profession?: string;
  allergies?: string;
  antecedents_medicaux?: string;
  mutuelle?: string;
  numero_securite_sociale?: string;
  user?: User;
}

export interface Medecin {
  id: number;
  user_id: number;
  specialite_id: number;
  numero_ordre: string;
  diplomes?: string;
  experience_annees: number;
  presentation?: string;
  cabinet_nom?: string;
  cabinet_adresse?: string;
  horaires_travail?: any;
  duree_consultation: number;
  prix_consultation: number;
  accepte_paiement_ligne: boolean;
  disponible: boolean;
  user?: User;
  specialite?: Specialite;
}

export interface Specialite {
  medecins_count: boolean;
  id: number;
  nom: string;
  description?: string;
  icone?: string;
  prix_consultation: number;
  active: boolean;
}


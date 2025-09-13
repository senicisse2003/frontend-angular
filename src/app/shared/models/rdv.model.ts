import { Paiement, Justificatif } from "./paiement.model";

export interface RendezVous {
  id: number;
  patient_id: number;
  medecin_id: number;
  date_heure: string;
  duree: number;
  motif?: string;
  statut: 'en_attente' | 'confirme' | 'annule' | 'termine';
  type_paiement: 'en_ligne' | 'au_cabinet';
  statut_paiement: 'en_attente' | 'paye' | 'rembourse';
  montant: number;
  notes_medecin?: string;
  confirme_at?: string;
  annule_at?: string;
  reference: string;
  created_at: string;
  updated_at: string;
  patient?: any;
  medecin?: any;
  paiement?: Paiement;
  justificatif?: Justificatif;
}

export interface CreneauDisponible {
  heure: string;
  datetime: string;
  disponible: boolean;
}
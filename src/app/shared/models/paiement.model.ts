import { RendezVous } from "./rdv.model";

export interface Paiement {
  id: number;
  rendez_vous_id: number;
  patient_id: number;
  montant: number;
  methode: 'stripe' | 'especes' | 'carte' | 'cheque' | 'virement';
  statut: 'en_attente' | 'reussi' | 'echoue' | 'rembourse';
  transaction_id?: string;
  donnees_paiement?: any;
  paye_at?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  rendezVous?: RendezVous;
}

export interface Justificatif {
  id: number;
  rendez_vous_id: number;
  numero_justificatif: string;
  chemin_fichier: string;
  nom_fichier: string;
  qr_code?: string;
  envoye_email: boolean;
  genere_at: string;
  created_at: string;
  updated_at: string;
}
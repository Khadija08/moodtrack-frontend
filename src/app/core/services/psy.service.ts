import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

const BASE = `${environment.apiUrl}/psy`;

@Injectable({ providedIn: 'root' })
export class PsyService {
  constructor(private http: HttpClient) {}

  // Dashboard — stats + patients + alertes non lues
  getDashboard() {
    return this.http.get<any>(`${BASE}/dashboard`);
  }

  // Liste de tous les patients
  getPatients() {
    return this.http.get<any[]>(`${BASE}/patients`);
  }

  // Créer un nouveau patient
  createPatient(data: {
    nom: string;
    prenom: string;
    email: string;
    password: string;
  }) {
    return this.http.post(`${BASE}/patients`, data);
  }

  // Détail d'un patient (checkins + alertes + score)
  getPatient(id: string) {
    return this.http.get<any>(`${BASE}/patient/${id}`);
  }

  // Toutes les alertes du psychologue
  getAlertes() {
    return this.http.get<any[]>(`${BASE}/alertes`);
  }

  // Marquer une alerte comme lue
  markAlerteLue(id: string) {
    return this.http.patch(`${BASE}/alertes/${id}/lu`, {});
  }
  getRelapseRisk(id: string) {
  return this.http.get<any>(`${BASE}/patient/${id}/relapse`);
}
}

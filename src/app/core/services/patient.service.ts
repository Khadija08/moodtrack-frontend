import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

const BASE = `${environment.apiUrl}/patient`;

@Injectable({ providedIn: 'root' })
export class PatientService {
  constructor(private http: HttpClient) {}

  // Soumettre un check-in quotidien
  submitCheckin(data: {
    mood: number;
    sleep: number;
    energy: 'low' | 'steady' | 'high';
    emotionalState: string[];
    negativeThoughts: boolean;
    medicationTaken: boolean;
    medicationNote?: string;
    journalText?: string;
  }) {
    return this.http.post(`${BASE}/checkin`, data);
  }

  // Récupérer les 30 derniers check-ins
  getCheckins() {
    return this.http.get<any[]>(`${BASE}/checkins`);
  }

  // Récupérer stats + score de stabilité
  getStats() {
    return this.http.get<any>(`${BASE}/stats`);
  }

  // Vérifier si check-in déjà fait aujourd'hui
  getToday() {
    return this.http.get<{ alreadyCheckedIn: boolean; checkin: any }>(
      `${BASE}/today`
    );
  }
}

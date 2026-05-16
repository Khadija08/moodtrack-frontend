import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { PsyService } from '../../../core/services/psy.service';
import { SidebarComponent } from '../../../shared/components/sidebar/sidebar.component';

@Component({
  selector: 'app-patient-profile',
  standalone: true,
  imports: [CommonModule, SidebarComponent],
  templateUrl: './patient-profile.component.html',
  styleUrl: './patient-profile.component.css'
})
export class PatientProfileComponent implements OnInit {
  user        = this.auth.currentUser();
  patient: any    = null;
  checkins: any[] = [];
  alertes: any[]  = [];
  stabilityScore  = 0;
  loading         = true;
  patientId       = '';
  relapseData: any= null;

  get initiales() {
    return (this.user?.prenom?.[0] || '') + (this.user?.nom?.[0] || '');
  }

  get patientInitiales() {
    return (this.patient?.prenom?.[0] || '') + (this.patient?.nom?.[0] || '');
  }

  get avgMood(): string {
    const v = this.checkins.map(c => c.mood).filter(Boolean);
    return v.length
      ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1)
      : '—';
  }

  get avgSleep(): string {
    const v = this.checkins.map(c => c.sleep).filter(Boolean);
    return v.length
      ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) + 'h'
      : '—';
  }

  get last7() {
    return this.checkins.slice(0, 7).reverse();
  }

  get circumference(): number {
    return 2 * Math.PI * 52;
  }

  get strokeOffset(): number {
    return this.circumference - (this.stabilityScore / 100) * this.circumference;
  }

  get riskSignals(): any[] {
    const last = this.checkins[0];
    if (!last) return [];
    return [
      {
        label: 'Désespoir',
        value: last.nlpAnalysis?.finalRiskLevel >= 2 ? 45 : 18,
        color: '#378ADD'
      },
      {
        label: 'Impulsivité',
        value: last.nlpAnalysis?.maniaAlert ? 74 : 20,
        color: last.nlpAnalysis?.maniaAlert ? '#E24B4A' : '#378ADD'
      },
      {
        label: 'Isolement social',
        value: last.emotionalState?.includes('Seul') ? 42 : 15,
        color: '#1D9E75'
      },
      {
        label: 'Anhédonie',
        value: last.mood <= 4 ? 31 : 10,
        color: '#EF9F27'
      }
    ];
  }

  get relapseColor(): string {
    if (!this.relapseData) return '#767683';
    if (this.relapseData.risk === 'high')     return '#E24B4A';
    if (this.relapseData.risk === 'moderate') return '#EF9F27';
    return '#1D9E75';
  }

  getMoodHeight(c: any): string {
    return c?.mood ? `${(c.mood / 10) * 100}%` : '10%';
  }

  getMoodColor(c: any): string {
    if (!c?.mood) return '#cfe6f2';
    if (c.mood <= 3) return '#E24B4A';
    if (c.mood <= 5) return '#EF9F27';
    return '#bac3ff';
  }

  getDayLabel(i: number): string {
    const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return days[d.getDay() === 0 ? 6 : d.getDay() - 1];
  }

  alerteLabel(type: string): string {
    const m: any = {
      suicide:     '🔴 Risque suicidaire',
      manie:       '🟠 Épisode maniaque',
      depression:  '🟡 Épisode dépressif',
      inactif:     '⚪ Patient inactif',
      medicaments: '🟡 Médicaments non pris'
    };
    return m[type] || type;
  }

  formatDate(d: any): string {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('fr-FR', {
      day: 'numeric', month: 'short',
      hour: '2-digit', minute: '2-digit'
    });
  }

  constructor(
    private auth: AuthService,
    private psySvc: PsyService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.patientId = this.route.snapshot.paramMap.get('id') || '';
    if (this.patientId) {
      // Charger profil patient
      this.psySvc.getPatient(this.patientId).subscribe((r: any) => {
        this.patient        = r.patient;
        this.checkins       = r.checkins  || [];
        this.alertes        = r.alertes   || [];
        this.stabilityScore = r.stabilityScore || 50;
        this.loading        = false;
      });

      // Charger prédiction rechute
      this.psySvc.getRelapseRisk(this.patientId).subscribe((r: any) => {
        this.relapseData = r;
      });
    }
  }

  goDashboard()   { this.router.navigate(['/psy/dashboard']); }
  goPatients()    { this.router.navigate(['/psy/patients']); }
  goMedications() {
    this.router.navigate(['/psy/patient', this.patientId, 'medications']);
  }
  logout()        { this.auth.logout(); }
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { PatientService } from '../../../core/services/patient.service';

@Component({
  selector: 'app-stability-progress',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stability-progress.component.html',
  styleUrl: './stability-progress.component.css'
})
export class StabilityProgressComponent implements OnInit {
  user = this.auth.currentUser();
  checkins: any[] = [];
  stabilityScore = 0;
  loading = true;

  get scoreLabel(): string {
    if (this.stabilityScore >= 75) return 'Stable';
    if (this.stabilityScore >= 50) return 'Modéré';
    return 'À risque';
  }

  get scoreColor(): string {
    if (this.stabilityScore >= 75) return '#1D9E75';
    if (this.stabilityScore >= 50) return '#EF9F27';
    return '#E24B4A';
  }

  get circumference(): number { return 2 * Math.PI * 88; }

  get strokeOffset(): number {
    return this.circumference - (this.stabilityScore / 100) * this.circumference;
  }

  get last7(): any[] { return this.checkins.slice(0, 7).reverse(); }

  get sleepConsistency(): number {
    if (!this.checkins.length) return 0;
    const good = this.checkins.filter(c => c.sleep >= 6 && c.sleep <= 9).length;
    return Math.round((good / this.checkins.length) * 100);
  }

  get journalDays(): number {
    return this.checkins.filter(c => c.journalText?.trim()).length;
  }

  get prevScore(): number {
    return this.stabilityScore > 7 ? this.stabilityScore - 7 : 50;
  }

  // ← méthode ajoutée ici
  getEmptyDays(): number[] {
    const empty = 7 - this.last7.length;
    return empty > 0 ? Array(empty).fill(0) : [];
  }

  getMoodHeight(c: any): string {
    return c?.mood ? `${(c.mood / 10) * 100}%` : '10%';
  }

  getMoodColor(c: any): string {
    if (!c?.mood) return '#e8f8f2';
    if (c.mood <= 3) return '#E24B4A';
    if (c.mood <= 5) return '#EF9F27';
    return '#1D9E75';
  }

  getDayLabel(i: number): string {
    const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return days[d.getDay() === 0 ? 6 : d.getDay() - 1];
  }

  riskLabel(r: number): string {
    return ['Stable', 'Attention', 'Dépression', 'Critique'][Math.min(r, 3)];
  }

  riskStyle(r: number): string {
    const styles = [
      'background:#e8f8f2;color:#1D9E75',
      'background:#FAEEDA;color:#633806',
      'background:#E6F1FB;color:#0C447C',
      'background:#FCEBEB;color:#791F1F'
    ];
    return styles[Math.min(r, 3)];
  }

  formatDate(d: any): string {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('fr-FR', {
      day: 'numeric', month: 'short'
    });
  }

  constructor(
    private auth: AuthService,
    private patientSvc: PatientService,
    private router: Router
  ) {}

  ngOnInit() {
    this.patientSvc.getStats().subscribe((r: any) => {
      this.checkins       = r.checkins || [];
      this.stabilityScore = r.stabilityScore || 50;
      this.loading        = false;
    });
  }

  goCheckin() { this.router.navigate(['/patient/checkin']); }
  goJournal() { this.router.navigate(['/patient/journal']); }
  logout()    { this.auth.logout(); }
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { PsyService } from '../../../core/services/psy.service';
import { SidebarComponent } from '../../../shared/components/sidebar/sidebar.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule,SidebarComponent],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  user = this.auth.currentUser();
  stats: any = null;
  patients: any[] = [];
  alertes: any[] = [];
  showAddPatient = false;
  newP = { nom: '', prenom: '', email: '', password: '' };
  todayLabel = '';

  get initiales() {
    return (this.user?.prenom?.[0] || '') + (this.user?.nom?.[0] || '');
  }

  get nonLuesCount(): number {
    return this.alertes.filter(a => !a.lu).length;
  }

  constructor(
    private auth: AuthService,
    private psySvc: PsyService,
    private router: Router
  ) {}

  ngOnInit() {
    const d = new Date();
    this.todayLabel = d.toLocaleDateString('fr-FR', {
      weekday: 'long', day: 'numeric',
      month: 'long', year: 'numeric'
    });
    this.load();
  }

  load() {
    this.psySvc.getDashboard().subscribe((r: any) => {
      this.stats    = r.stats;
      this.patients = r.patients;
      this.alertes  = r.alertes;
    });
  }

  addPatient() {
    this.psySvc.createPatient(this.newP).subscribe(() => {
      this.showAddPatient = false;
      this.newP = { nom: '', prenom: '', email: '', password: '' };
      this.load();
    });
  }

  markLu(a: any) {
    this.psySvc.markAlerteLue(a._id).subscribe(() => a.lu = true);
  }

  openPatient(id: string) { this.router.navigate(['/psy/patient', id]); }
  goPatients()            { this.router.navigate(['/psy/patients']); }
  goAlertes()             { this.router.navigate(['/psy/alertes']); }
  goMedications()         { this.router.navigate(['/psy/patients']); }
  goDashboard()           { } // déjà sur dashboard
  logout()                { this.auth.logout(); }

  riskClass(level: number, manie: boolean) {
    if (manie)       return 'badge badge-manie';
    if (level === 0) return 'badge badge-stable';
    if (level === 1) return 'badge badge-attention';
    if (level === 2) return 'badge badge-depression';
    return 'badge badge-critique';
  }

  riskLabel(level: number, manie: boolean) {
    if (manie)       return 'Manie';
    if (level === 0) return 'Stable';
    if (level === 1) return 'Attention';
    if (level === 2) return 'Dépression';
    return 'Critique';
  }

  alerteLabel(type: string) {
    const m: any = {
      suicide:     '🔴 Risque suicidaire',
      manie:       '🟠 Épisode maniaque',
      depression:  '🟡 Épisode dépressif',
      inactif:     '⚪ Patient inactif',
      medicaments: '🟡 Médicaments non pris'
    };
    return m[type] || type;
  }

  alerteDotColor(level: string) {
    const c: any = {
      urgence:      '#E24B4A',
      important:    '#EF9F27',
      attention:    '#378ADD',
      surveillance: '#1D9E75'
    };
    return c[level] || '#767683';
  }

  formatDate(d: any) {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('fr-FR', {
      day: 'numeric', month: 'short',
      hour: '2-digit', minute: '2-digit'
    });
  }
}

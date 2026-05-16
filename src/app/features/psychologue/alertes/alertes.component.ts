import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { PsyService } from '../../../core/services/psy.service';
import { SidebarComponent } from '../../../shared/components/sidebar/sidebar.component';

@Component({
  selector: 'app-alertes',
  standalone: true,
  imports: [CommonModule,SidebarComponent],
  templateUrl: './alertes.component.html',
  styleUrl: './alertes.component.css'
})
export class AlertesComponent implements OnInit {
  user = this.auth.currentUser();
  alertes: any[] = [];
  loading = true;
  filterLevel = 'all';

  get initiales() {
    return (this.user?.prenom?.[0] || '') + (this.user?.nom?.[0] || '');
  }

  get filtered() {
    if (this.filterLevel === 'all') return this.alertes;
    return this.alertes.filter(a => a.level === this.filterLevel);
  }

  get urgenceCount()     { return this.alertes.filter(a => a.level === 'urgence').length; }
  get importantCount()   { return this.alertes.filter(a => a.level === 'important').length; }
  get attentionCount()   { return this.alertes.filter(a => a.level === 'attention').length; }
  get nonLuesCount()     { return this.alertes.filter(a => !a.lu).length; }

  constructor(
    private auth: AuthService,
    private psySvc: PsyService,
    private router: Router
  ) {}

  ngOnInit() {
    this.psySvc.getAlertes().subscribe((r: any[]) => {
      this.alertes = r;
      this.loading = false;
    });
  }

  markLu(a: any) {
    this.psySvc.markAlerteLue(a._id).subscribe(() => {
      a.lu = true;
    });
  }

  markAllLu() {
    this.alertes.filter(a => !a.lu).forEach(a => this.markLu(a));
  }

  openPatient(id: string) {
    this.router.navigate(['/psy/patient', id]);
  }

  alerteLabel(type: string): string {
    const m: any = {
      suicide:     'Risque suicidaire',
      manie:       'Épisode maniaque',
      depression:  'Épisode dépressif',
      inactif:     'Patient inactif',
      medicaments: 'Médicaments non pris'
    };
    return m[type] || type;
  }

  alerteIcon(type: string): string {
    const m: any = {
      suicide:     'emergency',
      manie:       'bolt',
      depression:  'cloud',
      inactif:     'person_off',
      medicaments: 'medication'
    };
    return m[type] || 'warning';
  }

  levelLabel(level: string): string {
    const m: any = {
      urgence:      '🔴 Urgence',
      important:    '🟠 Important',
      attention:    '🟡 Attention',
      surveillance: '🟢 Surveillance'
    };
    return m[level] || level;
  }

  levelStyle(level: string): string {
    const m: any = {
      urgence:      'background:#FCEBEB;color:#791F1F',
      important:    'background:#FAEEDA;color:#633806',
      attention:    'background:#E6F1FB;color:#0C447C',
      surveillance: 'background:#E1F5EE;color:#0F6E56'
    };
    return m[level] || '';
  }

  dotColor(level: string): string {
    const m: any = {
      urgence:      '#E24B4A',
      important:    '#EF9F27',
      attention:    '#378ADD',
      surveillance: '#1D9E75'
    };
    return m[level] || '#767683';
  }

  formatDate(d: any): string {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('fr-FR', {
      day: 'numeric', month: 'short',
      hour: '2-digit', minute: '2-digit'
    });
  }

  goDashboard()  { this.router.navigate(['/psy/dashboard']); }
  goPatients()   { this.router.navigate(['/psy/patients']); }
  goMedications(){ this.router.navigate(['/psy/patients']); }
  logout()       { this.auth.logout(); }
}

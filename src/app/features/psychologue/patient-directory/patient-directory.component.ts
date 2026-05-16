import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { PsyService } from '../../../core/services/psy.service';
import { SidebarComponent } from '../../../shared/components/sidebar/sidebar.component';

@Component({
  selector: 'app-patient-directory',
  standalone: true,
  imports: [CommonModule, FormsModule,SidebarComponent],
  templateUrl: './patient-directory.component.html',
  styleUrl: './patient-directory.component.css'
})
export class PatientDirectoryComponent implements OnInit {
  user = this.auth.currentUser();
  patients: any[] = [];
  loading = true;
  search = '';
  filterRisk = 'all';
  showAdd = false;
  newP = { nom: '', prenom: '', email: '', password: '' };

  get initiales() {
    return (this.user?.prenom?.[0] || '') + (this.user?.nom?.[0] || '');
  }

  get filtered() {
    return this.patients.filter(p => {
      const matchSearch = !this.search ||
        `${p.nom} ${p.prenom}`.toLowerCase().includes(this.search.toLowerCase());
      const matchFilter =
        this.filterRisk === 'all' ||
        (this.filterRisk === 'stable'     && p.riskLevel === 0 && !p.maniaAlert) ||
        (this.filterRisk === 'depressive' && p.riskLevel === 2 && !p.maniaAlert) ||
        (this.filterRisk === 'manic'      && p.maniaAlert) ||
        (this.filterRisk === 'suicide'    && p.riskLevel === 3);
      return matchSearch && matchFilter;
    });
  }

  get critiquesCount(): number {
    return this.patients.filter(p => p.riskLevel >= 3 || p.maniaAlert).length;
  }

  get stabiliteRate(): number {
    if (!this.patients.length) return 0;
    return Math.round(
      this.patients.filter(p => p.riskLevel === 0 && !p.maniaAlert).length
      / this.patients.length * 100
    );
  }

  constructor(
    private auth: AuthService,
    private psySvc: PsyService,
    private router: Router
  ) {}

  ngOnInit() { this.load(); }

  load() {
    this.psySvc.getDashboard().subscribe((r: any) => {
      this.patients = r.patients || [];
      this.loading = false;
    });
  }

  addPatient() {
    this.psySvc.createPatient(this.newP).subscribe(() => {
      this.showAdd = false;
      this.newP = { nom: '', prenom: '', email: '', password: '' };
      this.load();
    });
  }

  openPatient(id: string) { this.router.navigate(['/psy/patient', id]); }
  goDashboard()           { this.router.navigate(['/psy/dashboard']); }
  logout()                { this.auth.logout(); }

  riskBadgeStyle(p: any): string {
    if (p.riskLevel === 3) return 'background:#FCEBEB;color:#791F1F';
    if (p.maniaAlert)      return 'background:#FAEEDA;color:#633806';
    if (p.riskLevel === 2) return 'background:#E6F1FB;color:#0C447C';
    if (p.riskLevel === 1) return 'background:#FAEEDA;color:#633806';
    return 'background:#E1F5EE;color:#0F6E56';
  }

  riskLabel(p: any): string {
    if (p.riskLevel === 3) return '⚠ Suicide Risk';
    if (p.maniaAlert)      return '↑ Manic Risk';
    if (p.riskLevel === 2) return '↓ Depressive Risk';
    if (p.riskLevel === 1) return 'Attention';
    return '✓ Stable';
  }

  relapseProb(p: any): number {
    let v = 0;
    if (p.mood  && p.mood  <= 3) v += 25;
    if (p.sleep && p.sleep <  4) v += 25;
    if (p.riskLevel >= 2)        v += 20;
    if (p.maniaAlert)            v += 30;
    return Math.min(99, v);
  }

  formatDate(d: any): string {
    if (!d) return 'Jamais';
    return new Date(d).toLocaleDateString('fr-FR', {
      day: 'numeric', month: 'short'
    });
  }
}

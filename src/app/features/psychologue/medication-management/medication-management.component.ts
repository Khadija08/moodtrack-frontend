import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { PsyService } from '../../../core/services/psy.service';
import { SidebarComponent } from '../../../shared/components/sidebar/sidebar.component';

@Component({
  selector: 'app-medication-management',
  standalone: true,
  imports: [CommonModule,SidebarComponent],
  templateUrl: './medication-management.component.html',
  styleUrl: './medication-management.component.css'
})
export class MedicationManagementComponent implements OnInit {
  user = this.auth.currentUser();
  patient: any = null;
  checkins: any[] = [];
  patientId = '';
  loading = true;

  get initiales() {
    return (this.user?.prenom?.[0] || '') + (this.user?.nom?.[0] || '');
  }

  get circumference(): number {
    return 2 * Math.PI * 52;
  }

  get strokeOffset(): number {
    return this.circumference - (this.adherenceRate / 100) * this.circumference;
  }

  get adherenceRate(): number {
    if (!this.checkins.length) return 0;
    const taken = this.checkins.filter(c => c.medicationTaken).length;
    return Math.round((taken / this.checkins.length) * 100);
  }

  get adherenceColor(): string {
    if (this.adherenceRate >= 80) return '#1D9E75';
    if (this.adherenceRate >= 60) return '#EF9F27';
    return '#E24B4A';
  }

  get missedDays(): number {
    return this.checkins.filter(c => !c.medicationTaken).length;
  }
  
  medications = [
    {
      nom: 'Sertraline (Zoloft)',
      type: 'SSRI · Antidépresseur',
      dosage: '50mg',
      frequence: '1x / jour',
      moment: 'Matin',
      adherence: 98
    },
    {
      nom: 'Quétiapine (Seroquel)',
      type: 'Antipsychotique · Aide au sommeil',
      dosage: '25mg',
      frequence: '1x / jour',
      moment: 'Soir',
      adherence: 85
    }
  ];

  formatDate(d: any): string {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('fr-FR', {
      day: 'numeric', month: 'short'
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
      this.psySvc.getPatient(this.patientId).subscribe((r: any) => {
        this.patient  = r.patient;
        this.checkins = r.checkins || [];
        this.loading  = false;
      });
    }
  }

  goBack()     { this.router.navigate(['/psy/patient', this.patientId]); }
  goDashboard(){ this.router.navigate(['/psy/dashboard']); }
  goPatients() { this.router.navigate(['/psy/patients']); }
  logout()     { this.auth.logout(); }
}

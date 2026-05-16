import { Component, Input } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent {
    // Page active passée depuis le parent
  @Input() activePage: 'dashboard' | 'patients' | 'alertes' | 'medications' = 'dashboard';

  // Nombre alertes non lues passé depuis le parent
  @Input() nonLuesCount: number = 0;

  get initiales() {
    const u = this.auth.currentUser();
    return (u?.prenom?.[0] || '') + (u?.nom?.[0] || '');
  }

  get user() { return this.auth.currentUser(); }

  constructor(private auth: AuthService, private router: Router) {}

  goDashboard()   { this.router.navigate(['/psy/dashboard']); }
  goPatients()    { this.router.navigate(['/psy/patients']); }
  goAlertes()     { this.router.navigate(['/psy/alertes']); }
  goMedications() { this.router.navigate(['/psy/patients']); }
  logout()        { this.auth.logout(); }
}



import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  { path: '', redirectTo: '/auth/login', pathMatch: 'full' },

  // ── Auth ──────────────────────────────────────────────────────
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        loadComponent: () =>
          import('./features/auth/login/login.component').then(m => m.LoginComponent)
      }
    ]
  },

  // ── Patient ───────────────────────────────────────────────────
  {
    path: 'patient',
    canActivate: [authGuard, roleGuard], // On ne passe plus de parenthèses ici
    data: { expectedRole: 'patient' },
    children: [
      { path: '', redirectTo: 'checkin', pathMatch: 'full' },
      {
        path: 'checkin',
        loadComponent: () =>
          import('./features/patient/daily-checkin/daily-checkin.component').then(m => m.DailyCheckinComponent)
      },
      {
        path: 'journal',
        loadComponent: () =>
          import('./features/patient/emotional-journal/emotional-journal.component').then(m => m.EmotionalJournalComponent)
      },
      {
        path: 'history',
        loadComponent: () =>
          import('./features/patient/stability-progress/stability-progress.component').then(m => m.StabilityProgressComponent)
      }
    ]
  },

  // ── Psychologue ───────────────────────────────────────────────
  {
    path: 'psy',
    canActivate: [authGuard, roleGuard], // On retire les parenthèses ici
    data: { expectedRole: 'psychologue' },
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/psychologue/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'patients',
        loadComponent: () =>
          import('./features/psychologue/patient-directory/patient-directory.component').then(m => m.PatientDirectoryComponent)
      },
      {
        path: 'patient/:id',
        loadComponent: () =>
          import('./features/psychologue/patient-profile/patient-profile.component').then(m => m.PatientProfileComponent)
      },
      {
        path: 'alertes',
        loadComponent: () =>
          import('./features/psychologue/alertes/alertes.component')
          .then(m => m.AlertesComponent)
      },
      {
        path: 'patient/:id/medications',
        loadComponent: () =>
          import('./features/psychologue/medication-management/medication-management.component').then(m => m.MedicationManagementComponent)
      }
    ]
  },

  { path: '**', redirectTo: '/auth/login' }
];

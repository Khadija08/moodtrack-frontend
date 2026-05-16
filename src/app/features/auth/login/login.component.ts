import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  email = ''; password = '';
  role: 'psychologue' | 'patient' = 'psychologue';
  loading = false; error = ''; showPwd = false;

  constructor(private auth: AuthService, private router: Router) {}

  login() {
    this.loading = true; this.error = '';
    this.auth.login(this.email, this.password).subscribe({
      next: (r) => {
        this.loading = false;
        this.router.navigate(r.user.role === 'psychologue' ? ['/psy/dashboard'] : ['/patient/checkin']);
      },
      error: (e) => {
        this.loading = false;
        this.error = e.error?.message || 'Identifiants incorrects';
      }
    });
  }
}




import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';


export interface User {
  id: string;
  nom: string;
  prenom: string;
  email: string;
  role: 'psychologue' | 'patient';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private API = `${environment.apiUrl}/auth`;
  currentUser = signal<User | null>(this.loadUser());

  constructor(private http: HttpClient, private router: Router) {}

  private loadUser(): User | null {
    const s = localStorage.getItem('user');
    return s ? JSON.parse(s) : null;
  }

  login(email: string, password: string) {
    return this.http.post<{ token: string; user: User }>(
      `${this.API}/login`,
      { email, password }
    ).pipe(
      tap(res => {
        localStorage.setItem('token', res.token);
        localStorage.setItem('user', JSON.stringify(res.user));
        this.currentUser.set(res.user);
      })
    );
  }

  logout() {
    localStorage.clear();
    this.currentUser.set(null);
    this.router.navigate(['/auth/login']);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isLoggedIn(): boolean {
    return !!this.getToken();
  }

  getRole(): string | undefined {
    return this.currentUser()?.role;
  }

  // Alias utilisé dans role.guard.ts
  getUserRole(): string | undefined {
    return this.currentUser()?.role;
  }
}

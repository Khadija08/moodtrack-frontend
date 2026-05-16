import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { PatientService } from '../../../core/services/patient.service';

@Component({
  selector: 'app-emotional-journal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './emotional-journal.component.html',
  styleUrl: './emotional-journal.component.css'
})
export class EmotionalJournalComponent implements OnInit {
  user = this.auth.currentUser();
  todayLabel = '';
  journalText = '';
  tags: string[] = [];
  loading = false;
  result: any = null;

  availableTags = [
    'Travail', 'Famille', 'Santé',
    'Relations', 'Gratitude', 'Rêves',
    'Amis', 'Sport'
  ];

  prompts = [
    "Qu'est-ce qui vous a fait vous sentir soutenu aujourd'hui ?",
    "Décrivez un moment de calme vécu cette semaine.",
    "Qu'est-ce qui vous a donné de l'énergie aujourd'hui ?",
    "Y a-t-il quelque chose que vous aimeriez changer demain ?",
    "Qu'avez-vous accompli aujourd'hui dont vous êtes fier ?"
  ];
  currentPrompt = '';

  get wordCount(): number {
    return this.journalText.trim()
      ? this.journalText.trim().split(/\s+/).length
      : 0;
  }

  get canSubmit(): boolean {
    return this.journalText.trim().length > 0 && !this.loading;
  }

  constructor(
    private auth: AuthService,
    private patientSvc: PatientService,
    private router: Router
  ) {}

  ngOnInit() {
    const d = new Date();
    this.todayLabel = d.toLocaleDateString('fr-FR', {
      weekday: 'long', day: 'numeric', month: 'long'
    });
    this.todayLabel =
      this.todayLabel.charAt(0).toUpperCase() + this.todayLabel.slice(1);
    this.currentPrompt =
      this.prompts[Math.floor(Math.random() * this.prompts.length)];
  }

  toggleTag(t: string) {
    const i = this.tags.indexOf(t);
    if (i >= 0) this.tags.splice(i, 1);
    else this.tags.push(t);
  }

  submit() {
    if (!this.canSubmit) return;
    this.loading = true;
    this.patientSvc.submitCheckin({
      mood: 5, sleep: 7, energy: 'steady',
      emotionalState: this.tags,
      negativeThoughts: false,
      medicationTaken: true,
      journalText: this.journalText
    }).subscribe({
      next: (r: any) => {
        this.result  = r.nlpAnalysis;
        this.loading = false;
      },
      error: () => { this.loading = false; }
    });
  }

  goCheckin() { this.router.navigate(['/patient/checkin']); }
  goHistory() { this.router.navigate(['/patient/history']); }
  logout()    { this.auth.logout(); }
}

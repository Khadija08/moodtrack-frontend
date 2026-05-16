import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { PatientService } from '../../../core/services/patient.service';

@Component({
  selector: 'app-daily-checkin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './daily-checkin.component.html',
  styleUrl: './daily-checkin.component.css'
})
export class DailyCheckinComponent implements OnInit {
  user = this.auth.currentUser();
  todayLabel = '';
  alreadyCheckedIn = false;
  loading = false;
  result: any = null;

  // Champs
  mood = 7;
  sleep = 7.5;
  energy: 'low' | 'steady' | 'high' = 'steady';
  negativeThoughts = false;
  medicationTaken = true;
  medicationNote = '';
  selectedEmotions: string[] = [];

  emotions = [
    { label: 'Paisible',      icon: 'sentiment_satisfied' },
    { label: 'Anxieux',       icon: 'sentiment_stressed'  },
    { label: 'Reconnaissant', icon: 'favorite'            },
    { label: 'Fatigué',       icon: 'bedtime'             },
    { label: 'Concentré',     icon: 'center_focus_strong' },
    { label: 'Mélancolique',  icon: 'cloud'               },
    { label: 'Irritable',     icon: 'mood_bad'            },
    { label: 'Espoir',        icon: 'wb_sunny'            },
    { label: 'Seul',          icon: 'person_off'          },
  ];

  moodLabels = [
    '', 'Très mal', 'Mal', 'Difficile', 'Triste', 'Neutre',
    'Calme', 'Bien', 'Très bien', 'Excellent', 'Euphorique'
  ];

  get moodLabel() { return this.moodLabels[this.mood] || 'Calme'; }

  get sleepHint(): string {
    if (this.sleep < 4)  return '⚠ Sommeil critique — moins de 4h';
    if (this.sleep < 6)  return 'Sommeil insuffisant pour un bon rétablissement';
    if (this.sleep > 10) return '⚠ Hypersomnie détectée — plus de 10h';
    return 'Un sommeil réparateur est clé pour votre équilibre.';
  }

  get sleepHintDanger(): boolean {
    return this.sleep < 4 || this.sleep > 10;
  }

  get resultTitle(): string {
    if (!this.result) return '';
    if (this.result.maniaAlert)        return 'Signes maniaques détectés';
    if (this.result.finalRiskLevel === 0) return 'État stable';
    if (this.result.finalRiskLevel === 1) return 'À surveiller';
    return 'Alerte clinique';
  }

  get resultClass(): string {
    if (!this.result) return '';
    if (this.result.maniaAlert)           return 'result-warn';
    if (this.result.finalRiskLevel === 0) return 'result-ok';
    if (this.result.finalRiskLevel === 1) return 'result-warn';
    return 'result-danger';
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
    this.patientSvc.getToday().subscribe(r => {
      this.alreadyCheckedIn = r.alreadyCheckedIn;
    });
  }

  toggleEmotion(label: string) {
    const i = this.selectedEmotions.indexOf(label);
    if (i >= 0) this.selectedEmotions.splice(i, 1);
    else this.selectedEmotions.push(label);
  }

  submit() {
    this.loading = true;
    this.patientSvc.submitCheckin({
      mood:            this.mood,
      sleep:           this.sleep,
      energy:          this.energy,
      emotionalState:  this.selectedEmotions,
      negativeThoughts:this.negativeThoughts,
      medicationTaken: this.medicationTaken,
      medicationNote:  this.medicationNote,
      journalText:     ''
    }).subscribe({
      next: (r: any) => {
        this.result  = r.nlpAnalysis;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        alert('Erreur. Vérifiez votre connexion.');
      }
    });
  }

  goJournal()  { this.router.navigate(['/patient/journal']);  }
  goHistory()  { this.router.navigate(['/patient/history']);  }
  logout()     { this.auth.logout(); }
}

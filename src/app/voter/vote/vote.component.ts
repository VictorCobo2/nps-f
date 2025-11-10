import { Component, OnInit } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth.service';
import { Survey, SurveyService } from 'src/app/core/services/survey.service';
import { VoterService } from 'src/app/core/services/voter.service';

@Component({
  selector: 'app-vote',
  templateUrl: './vote.component.html',
  styleUrls: ['./vote.component.css']
})
export class VoteComponent implements OnInit {
  loading = false;
  submitting = false;
  loggingOut = false;
  survey?: Survey

  surveyId = 1;
  question = '¿Cuán probable es que recomiende el producto o servicio a un familiar o amigo?';

  form = this.fb.group({
    score: [5, [Validators.required, Validators.min(0), Validators.max(10)]]
  });

  alreadyVoted = false;
  previousScore: number | null = null;
  votedAt: string | null = null;

  constructor(
    private fb: FormBuilder,
    private voter: VoterService,
    private surveyService: SurveyService,
    private snack: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadSurvey();
    this.loadMyVote();
  }

  loadMyVote(): void {
    this.loading = true;
    this.voter.myVote().subscribe({
      next: res => {
        this.loading = false;
        if (res.success && res.data) {
          this.alreadyVoted = true;
          this.previousScore = res.data.score;
          this.votedAt = res.data.createdAt;
          this.form.disable();
        }
      },
      error: _ => {
        this.loading = false;
      }
    });
  }

  loadSurvey(): void {
    this.loading = true;
    this.surveyService.getSurvey().subscribe({
      next: res => {
        this.loading = false;
        if (res.success && res.data) {
          this.survey = res.data;
        }
      },
      error: _ => {
        this.loading = false;
      }
    });
  }


  submit(): void {
    if (this.form.invalid || this.submitting || this.alreadyVoted) return;

    this.submitting = true;
    const score = this.form.value.score!;

    this.voter.vote({ surveyId: this.surveyId, score }).subscribe({
      next: res => {
        this.submitting = false;
        if (!res.success) {
          this.snack.open(res.message ?? 'No fue posible registrar el voto', 'Cerrar', { duration: 3000 });
          return;
        }
        this.snack.open('¡Voto registrado con éxito!', 'OK', { duration: 2000 });
        this.alreadyVoted = true;
        this.previousScore = score;
        this.votedAt = new Date().toISOString();
        this.form.disable();
      },
      error: err => {
        this.submitting = false;
        const msg = err?.error?.message ?? 'Error al registrar el voto';
        this.snack.open(msg, 'Cerrar', { duration: 3000 });
      }
    });
  }
}

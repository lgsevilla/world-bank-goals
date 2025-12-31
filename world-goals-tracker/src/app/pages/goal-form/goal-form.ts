import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { GoalsService } from '../../services/goals-service';
import { Goal } from '../../models/goal';
import { Country } from '../../models/country';
import { Indicator } from '../../models/indicator';
import { WorldBankService } from '../../services/world-bank';
import { INDICATORS } from '../../data/indicators'

@Component({
  selector: 'app-goal-form',
  standalone: false,
  templateUrl: './goal-form.html',
  styleUrl: './goal-form.css',
})
export class GoalFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private goalsService = inject(GoalsService);
  private cdr = inject(ChangeDetectorRef);
  private wb = inject(WorldBankService);

  countries: Country[] = [];
  countriesLoading = true;

  indicators: Indicator[] = INDICATORS;

  saving = false;
  error = '';
  goalId: string | null = null;

  form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.minLength(3)]],
    countryCode: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(3)]],
    indicatorId: ['', [Validators.required]],

    targetValue: this.fb.nonNullable.control(0, { validators: [Validators.required] }),
    targetYear: this.fb.nonNullable.control(2030, {
      validators: [Validators.required, Validators.min(1900), Validators.max(2100)],
    }),

    direction: this.fb.nonNullable.control<'increase' | 'decrease'>('increase', { validators: [Validators.required] }),
    status: this.fb.nonNullable.control<'active' | 'completed' | 'archived'>('active', { validators: [Validators.required] }),

    notes: this.fb.nonNullable.control(''),
  });

  ngOnInit(): void {
    this.wb.getCountries().subscribe({
      next: (data) => {
        this.countries = data;
        this.countriesLoading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Failed to load countries.';
        this.countriesLoading = false;
        this.cdr.detectChanges();
      },
    });

    this.goalId = this.route.snapshot.paramMap.get('id');

    if (this.goalId) {
      this.goalsService.getGoalById(this.goalId).subscribe({
        next: (goal) => {
          this.form.patchValue({
            title: goal.title ?? '',
            countryCode: goal.countryCode ?? '',
            indicatorId: goal.indicatorId ?? '',
            targetValue: goal.targetValue ?? 0,
            targetYear: goal.targetYear ?? 2030,
            direction: goal.direction ?? 'increase',
            status: goal.status ?? 'active',
            notes: goal.notes ?? '',
          });
          this.cdr.detectChanges();
        },
        error: () => {
          this.error = 'Failed to load goal.';
          this.cdr.detectChanges();
        },
      });
    }
  }

  submit(): void {
    console.log('SUBMIT clicked', this.form.value, this.form.valid, this.form.errors, this.form.controls);
    this.error = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();

    const payload: Goal = {
      title: raw.title,
      countryCode: raw.countryCode.toUpperCase(),
      indicatorId: raw.indicatorId,
      targetValue: Number(raw.targetValue),
      targetYear: Number(raw.targetYear),
      direction: raw.direction,
      status: raw.status,
      notes: raw.notes,
    };

    this.saving = true;

    const req$ = this.goalId
      ? this.goalsService.updateGoal(this.goalId, payload)
      : this.goalsService.createGoal(payload);

    req$.subscribe({
      next: () => {
        this.saving = false;
        this.cdr.detectChanges();
        this.router.navigate(['/goals']);
      },
      error: () => {
        this.saving = false;
        this.error = 'Failed to save goal.';
        this.cdr.detectChanges();
      },
    });
  }
}
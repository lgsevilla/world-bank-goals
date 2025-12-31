import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { GoalsService } from '../../services/goals-service';
import { WorldBankService } from '../../services/world-bank';
import { Goal } from '../../models/goal';
import { DataPoint } from '../../models/data-point';

@Component({
  selector: 'app-goal-chart',
  standalone: false,
  templateUrl: './goal-chart.html',
  styleUrls: ['./goal-chart.css'],
})

export class GoalChartComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private goalsService = inject(GoalsService);
  private wb = inject(WorldBankService);
  private cdr = inject(ChangeDetectorRef);

  loading = true;
  error = '';

  goal: Goal | null = null;
  series: DataPoint[] = [];

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) {
      this.error = 'No goal ID provided.';
      this.loading = false;
      this.cdr.detectChanges();
      return;
    }

    this.loading = true;
    this.error = '';

    this.goalsService.getGoalById(id).subscribe({
      next: (goal) => {
        this.goal = goal;

        this.wb.getIndicatorSeries(goal.countryCode, goal.indicatorId).subscribe({
          next: (data) => {
            this.series = data ?? [];
            this.loading = false;
            this.cdr.detectChanges();
          },
          error: () => {
            this.error = 'Failed to load time series from World Bank.';
            this.series = [];
            this.loading = false;
            this.cdr.detectChanges();
          },
        });
      },
      error: () => {
        this.error = 'Failed to load goal.';
        this.goal = null;
        this.series = [];
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }
}
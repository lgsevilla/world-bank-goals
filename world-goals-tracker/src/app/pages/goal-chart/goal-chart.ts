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

    this.goalsService.getGoalById(id).subscribe({
      next: (goal) => {
        this.goal = goal;

        this.wb.getIndicatorSeries(goal.countryCode, goal.indicatorId).subscribe({
          next: (data) => {
            this.series = data.filter(d => d.value !== null && d.value !== undefined) as any;
            this.loading = false;
            this.cdr.detectChanges();
          },
          error: () => {
            this.error = 'Failed to load time series from World Bank.';
            this.loading = false;
            this.cdr.detectChanges();
          },
        });
      },
      error: () => {
        this.error = 'Failed to load goal.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  buildPath(points: DataPoint[]): string {
    const left = 40;
    const top = 10;
    const width = 550;
    const height = 200;

    const xs = points.map(p => p.year);
    const ys = points.map(p => Number(p.value));

    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);

    const scaleX = (x: number) =>
      left + ((x - minX) / (maxX - minX || 1)) * width;

    const scaleY = (y: number) =>
      top + height - ((y - minY) / (maxY - minY || 1)) * height;

    return points
      .map((p, i) => {
        const x = scaleX(p.year);
        const y = scaleY(Number(p.value));
        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');
  }
}

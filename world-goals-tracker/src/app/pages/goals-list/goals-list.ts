import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { GoalsService } from '../../services/goals-service';
import { Goal } from '../../models/goal';

@Component({
  selector: 'app-goals-list',
  standalone: false,
  templateUrl: './goals-list.html',
  styleUrl: './goals-list.css',
})
export class GoalsListComponent implements OnInit {
  private goalsService = inject(GoalsService);
  private cdr = inject(ChangeDetectorRef);

  goals: Goal[] = [];
  loading = true;
  error = '';

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.goalsService.getGoals().subscribe({
      next: (data) => {
        this.goals = data;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Failed to load goals.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  deleteGoal(id?: string): void {
    if (!id) return;
    if (!confirm('Delete this goal?')) return;

    this.goalsService.deleteGoal(id).subscribe({
      next: () => this.load(),
      error: () => {
        this.error = 'Failed to delete goal.';
        this.cdr.detectChanges();
      },
    });
  }
}
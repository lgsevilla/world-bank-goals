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

  allGoals: Goal[] = [];
  goals: Goal[] = [];
  loading = true;
  error = '';
  search = '';
  status: 'all' | 'active' | 'completed' | 'archived' = 'all';
  sort: 'createdDesc' | 'createdAsc' | 'targetYearAsc' | 'targetYearDesc' = 'createdDesc';

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.goalsService.getGoals().subscribe({
      next: (data) => {
        this.allGoals = data;
        this.applyView();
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

  applyView(): void {
    let result = [...this.allGoals];

    if (this.status !== 'all') {
      result = result.filter((g) => g.status === this.status);
    }

    if (this.search) {
      result = result.filter((g) => {
        const hay = `${g.title} ${g.countryCode} ${g.indicatorId}`.toLowerCase();
        return hay.includes(this.search);
      });
    }

    if (this.sort === 'targetYearAsc') {
      result.sort((a, b) => (a.targetYear ?? 0) - (b.targetYear ?? 0));
    } else if (this.sort === 'targetYearDesc') {
      result.sort((a, b) => (b.targetYear ?? 0) - (a.targetYear ?? 0));
    } else if (this.sort === 'createdAsc') {
      result.sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
    } else { // createdDesc
      result.sort((a, b) => (a.createdAt ?? '').localeCompare(b.createdAt ?? ''));
    }

    this.goals = result;
  }

  setSearch(value: string): void {
    this.search = value?.trim().toLowerCase() ?? '';
    this.applyView();
  }

  setStatus(value: string): void {
    this.status = (value as any) ?? 'all';
    this.applyView();
  }

  setSort(value: string): void {
    this.sort = (value as any) ?? 'createdDesc';
    this.applyView();
  }


}
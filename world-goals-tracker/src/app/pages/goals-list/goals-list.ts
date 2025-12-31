import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { GoalsService } from '../../services/goals-service';
import { Goal } from '../../models/goal';
import { WorldBankService } from '../../services/world-bank';
import { GoalProgress } from '../../models/goal-progress';
import { forkJoin, of } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

@Component({
  selector: 'app-goals-list',
  standalone: false,
  templateUrl: './goals-list.html',
  styleUrls: ['./goals-list.css'],
})

export class GoalsListComponent implements OnInit {
  private goalsService = inject(GoalsService);
  private cdr = inject(ChangeDetectorRef);
  private wb = inject(WorldBankService);

  allGoals: Goal[] = [];
  goals: Goal[] = [];
  loading = true;
  error = '';
  search = '';
  status: 'all' | 'active' | 'completed' | 'archived' = 'all';
  sort: 'createdDesc' | 'createdAsc' | 'targetYearAsc' | 'targetYearDesc' = 'createdDesc';

  selectedIds = new Set<string>();
  deletingSelected = false;

  progressByGoalId: Record<string, GoalProgress> = {};
  private latestCache: Record<string, { year: number; value: number } | null> = {};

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
        this.computeProgressForGoals(this.allGoals);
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
      result.sort((a, b) => (a.createdAt ?? '').localeCompare(b.createdAt ?? ''));
    } else { 
      result.sort((a, b) => (b.createdAt ?? '').localeCompare(a.createdAt ?? ''));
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

  computeProgressForGoals(goals: Goal[]): void {
    const tasks = goals
      .filter(g => !!g.id)
      .map(g => {
        const goalId = g.id as string;
        const key = `${g.countryCode}|${g.indicatorId}`;

        if (this.progressByGoalId[goalId]) return null;

        if (this.latestCache.hasOwnProperty(key)) {
          const cached = this.latestCache[key];
          this.progressByGoalId[goalId] = this.buildProgress(g, cached);
          return null;
        }

        return this.wb.getLatestIndicatorValue(g.countryCode, g.indicatorId).pipe(
          map(dp => {
            const cached = dp ? { year: dp.year, value: dp.value as number } : null;
            this.latestCache[key] = cached;
            this.progressByGoalId[goalId] = this.buildProgress(g, cached);
            return true;
          }),
          catchError((err) => {
            console.error('WorldBank progress error', err);
            this.latestCache[key] = null;
            this.progressByGoalId[goalId] = {
              currentValue: null,
              currentYear: null,
              ratio: null,
              percent: null,
              label: 'no_data',
            };
            return of(false);
          })
        );
      }).filter(Boolean);

      if (tasks.length === 0) {
        this.cdr.detectChanges();
        return;
      }

      forkJoin(tasks as any).subscribe({
        next: () => this.cdr.detectChanges(),
        error: () => this.cdr.detectChanges(),
      });
    }

  private buildProgress(goal: Goal, latest: { year: number; value: number } | null): GoalProgress {
    if (!latest || latest.value === null || latest.value === undefined || goal.targetValue === null || goal.targetValue === undefined) {
      return {
        currentValue: null,
        currentYear: null,
        ratio: null,
        percent: null,
        label: 'no_data',
      };
    }

    const currentValue = Number(latest.value);
    const targetValue = Number(goal.targetValue);

    if (!isFinite(currentValue) || !isFinite(targetValue) || targetValue === 0 || currentValue === 0) {
      return {
        currentValue,
        currentYear: latest.year,
        ratio: null,
        percent: null,
        label: 'no_data',
      };
    }

    let ratio: number;

    if (goal.direction === 'decrease') {
      ratio = targetValue / currentValue;
    } else {
      ratio = currentValue / targetValue;
    }

    const clamped = Math.max(0, Math.min(1, ratio));
    const percent = Math.round(clamped * 100);

    const label: GoalProgress['label'] =
      ratio >= 1 ? 'on_track' : 'behind';

    return {
      currentValue,
      currentYear: latest.year,
      ratio,
      percent,
      label,
    };
  }

  isSelected(id?: string): boolean {
    return !!id && this.selectedIds.has(id);
  }

  toggleSelected(id?: string, checked?: boolean): void {
    if (!id) return;
    if (checked) this.selectedIds.add(id);
    else this.selectedIds.delete(id);
    this.cdr.detectChanges();
  }

  selectAllVisible(checked: boolean): void {
    if (checked) {
      for (const g of this.goals) {
        if (g.id) this.selectedIds.add(g.id);
      }
    } else {
      for (const g of this.goals) {
        if (g.id) this.selectedIds.delete(g.id);
      }
    }
    this.cdr.detectChanges();
  }

  clearSelection(): void {
    this.selectedIds.clear();
    this.cdr.detectChanges();
  }

  get allVisibleSelected(): boolean {
    const ids = this.goals.map(g => g.id).filter(Boolean) as string[];
    return ids.length > 0 && ids.every(id => this.selectedIds.has(id));
  }

  get someVisibleSelected(): boolean {
    const ids = this.goals.map(g => g.id).filter(Boolean) as string[];
    return ids.some(id => this.selectedIds.has(id)) && !this.allVisibleSelected;
  }

  get selectedCount(): number {
    return this.selectedIds.size;
  }

  deleteSelected(): void {
    const ids = Array.from(this.selectedIds);
    if (ids.length === 0) return;

    if (!confirm(`Delete ${ids.length} selected goal(s)?`)) return;

    this.deletingSelected = true;
    this.error = '';

    const requests = ids.map(id =>
      this.goalsService.deleteGoal(id).pipe(
        catchError(() => {
          this.error = 'Failed to delete some selected goals.';
          return of(null);
        })
      )
    );

    forkJoin(requests).subscribe({
      next: () => {
        this.deletingSelected = false;
        this.selectedIds.clear();
        this.load();
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Failed to delete selected goals.';
        this.deletingSelected = false;
        this.cdr.detectChanges();
      },
    });
  }

}
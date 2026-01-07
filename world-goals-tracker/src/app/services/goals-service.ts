import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Goal } from '../models/goal';
import { retry } from 'rxjs/operators';

@Injectable({
  providedIn: 'root',
})
export class GoalsService {
  private http = inject(HttpClient);

  private readonly baseUrl = 'https://6952df07a319a928023a2f44.mockapi.io/api/v1';
  private readonly goalsUrl = `${this.baseUrl}/goals`;

  getGoals(): Observable<Goal[]> {
    return this.http.get<Goal[]>(this.goalsUrl).pipe(retry(2));
  }

  getGoalById(id: string): Observable<Goal> {
    return this.http.get<Goal>(`${this.goalsUrl}/${id}`);
  }

  createGoal(goal: Goal): Observable<Goal> {
    return this.http.post<Goal>(this.goalsUrl, {
      ...goal,
      createdAt: new Date().toISOString(),
    });
  }

  updateGoal(id: string, goal: Goal): Observable<Goal> {
    return this.http.put<Goal>(`${this.goalsUrl}/${id}`, goal);
  }

  deleteGoal(id: string): Observable<void> {
    return this.http.delete<void>(`${this.goalsUrl}/${id}`);
  }
}
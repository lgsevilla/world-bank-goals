import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home';
import { ExploreComponent } from './pages/explore/explore';
import { GoalsComponent } from './pages/goals/goals';
import { GoalFormComponent } from './pages/goal-form/goal-form';
import { GoalChartComponent } from './pages/goal-chart/goal-chart';

const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'explore', component: ExploreComponent },
  { path: 'goals', component: GoalsComponent },
  { path: 'goals/new', component: GoalFormComponent },
  { path: 'goals/:id/edit', component: GoalFormComponent },
  { path: 'goals/:id/chart', component: GoalChartComponent },
  { path: '**', redirectTo: '' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

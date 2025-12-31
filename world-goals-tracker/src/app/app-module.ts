import { NgModule, provideBrowserGlobalErrorListeners } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { provideHttpClient } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';

import { AppRoutingModule } from './app-routing-module';
import { App } from './app';
import { NavbarComponent } from './core/navbar/navbar';
import { HomeComponent } from './pages/home/home';
import { ExploreComponent } from './pages/explore/explore';
import { GoalsComponent } from './pages/goals/goals';
import { GoalsListComponent } from './pages/goals-list/goals-list';
import { GoalFormComponent } from './pages/goal-form/goal-form';
import { GoalChartComponent } from './pages/goal-chart/goal-chart';
import { ExploreCountryComponent } from './pages/explore-country/explore-country';
import { LineChartComponent } from './shared/line-chart/line-chart';

@NgModule({
  declarations: [
    App,
    NavbarComponent,
    HomeComponent,
    ExploreComponent,
    GoalsComponent,
    GoalsListComponent,
    GoalFormComponent,
    GoalChartComponent,
    ExploreCountryComponent,
    LineChartComponent
  ],
  imports: [
    BrowserModule,
    AppRoutingModule,
    ReactiveFormsModule
  ],
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideHttpClient()
  ],
  bootstrap: [App]
})
export class AppModule { }

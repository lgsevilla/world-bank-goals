import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GoalChartComponent } from './goal-chart';

describe('GoalChart', () => {
  let component: GoalChartComponent;
  let fixture: ComponentFixture<GoalChartComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GoalChartComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GoalChartComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

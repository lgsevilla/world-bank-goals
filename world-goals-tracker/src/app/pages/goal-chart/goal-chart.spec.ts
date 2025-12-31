import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GoalChart } from './goal-chart';

describe('GoalChart', () => {
  let component: GoalChart;
  let fixture: ComponentFixture<GoalChart>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GoalChart]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GoalChart);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

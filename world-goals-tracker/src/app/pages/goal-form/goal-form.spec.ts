import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GoalFormComponent } from './goal-form';

describe('GoalFormComponent', () => {
  let component: GoalFormComponent;
  let fixture: ComponentFixture<GoalFormComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GoalFormComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GoalFormComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

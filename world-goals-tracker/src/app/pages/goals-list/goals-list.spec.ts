import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GoalsListComponent } from './goals-list';

describe('GoalsList', () => {
  let component: GoalsListComponent;
  let fixture: ComponentFixture<GoalsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GoalsListComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GoalsListComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

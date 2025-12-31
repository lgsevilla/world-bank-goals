import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExploreComponent } from './explore';

describe('ExploreComponent', () => {
  let component: ExploreComponent;
  let fixture: ComponentFixture<ExploreComponent>;
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ExploreComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExploreComponent);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

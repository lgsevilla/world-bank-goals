import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExploreCountry } from './explore-country';

describe('ExploreCountry', () => {
  let component: ExploreCountry;
  let fixture: ComponentFixture<ExploreCountry>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ExploreCountry]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExploreCountry);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

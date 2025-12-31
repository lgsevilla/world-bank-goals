import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { WorldBankService } from '../../services/world-bank';
import { Country } from '../../models/country';

@Component({
  selector: 'app-explore',
  standalone: false,
  templateUrl: './explore.html',
  styleUrls: ['./explore.css'],
})
export class ExploreComponent implements OnInit {
  private wb = inject(WorldBankService);
  private cdr = inject(ChangeDetectorRef);

  countries: Country[] = [];
  loading = true;
  error = '';

  ngOnInit(): void {
    this.wb.getCountries().subscribe({
      next: (data) => {
        this.countries = data.slice(0, 20);
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Failed to load countries.';
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }
}
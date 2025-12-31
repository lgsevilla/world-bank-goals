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
  view: Country[] = [];

  loading = true;
  error = '';

  region = 'all';
  q = '';

  limit = 50;

  ngOnInit(): void {
    this.wb.getCountries().subscribe({
      next: (data) => {
        this.countries = data;
        this.applyFilters();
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

  get regions(): string[] {
    const set = new Set(
      this.countries
        .map((c) => (c.region ?? '').trim())
        .filter((r) => r.length > 0)
    );
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }

  setRegion(value: string): void {
    this.region = value || 'all';
    this.applyFilters();
  }

  setQuery(value: string): void {
    this.q = (value ?? '').trim().toLowerCase();
    this.applyFilters();
  }

  setLimit(value: string): void {
    const n = Number(value);
    this.limit = isFinite(n) && n > 0 ? n : 50;
    this.applyFilters();
  }

  private applyFilters(): void {
    let result = [...this.countries];

    if (this.region !== 'all') {
      result = result.filter((c) => (c.region ?? '') === this.region);
    }

    if (this.q) {
      result = result.filter((c) => {
        const hay = `${c.name} ${c.id} ${c.region} ${c.incomeLevel}`.toLowerCase();
        return hay.includes(this.q);
      });
    }

    this.view = result.slice(0, this.limit);

    this.cdr.detectChanges();
  }
}
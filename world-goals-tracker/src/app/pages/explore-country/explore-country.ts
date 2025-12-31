import { Component, OnInit, inject, ChangeDetectorRef } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { WorldBankService } from '../../services/world-bank';
import { DataPoint } from '../../models/data-point';
import { INDICATORS } from '../../data/indicators';
import { Indicator } from '../../models/indicator';

@Component({
  selector: 'app-explore-country',
  standalone: false,
  templateUrl: './explore-country.html',
  styleUrls: ['./explore-country.css'],
})

export class ExploreCountryComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private wb = inject(WorldBankService);
  private cdr = inject(ChangeDetectorRef);

  loading = true;
  error = '';

  countryCode = '';
  indicators: Indicator[] = INDICATORS;
  selectedIndicatorId = INDICATORS[0]?.id ?? '';

  series: DataPoint[] = [];

  ngOnInit(): void {
    const code = this.route.snapshot.paramMap.get('countryCode');
    if (!code) {
      this.error = 'Missing country code.';
      this.loading = false;
      this.cdr.detectChanges();
      return;
    }

    this.countryCode = code.toUpperCase();
    this.fetchSeries();
  }

  onIndicatorChange(value: string): void {
    this.selectedIndicatorId = value;
    this.fetchSeries();
  }

  fetchSeries(): void {
    if (!this.countryCode || !this.selectedIndicatorId) return;

    this.loading = true;
    this.error = '';

    this.wb.getIndicatorSeries(this.countryCode, this.selectedIndicatorId).subscribe({
      next: (data) => {
        this.series = data ?? [];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.error = 'Failed to load indicator series.';
        this.series = [];
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  get selectedIndicatorName(): string {
    return this.indicators.find((i) => i.id === this.selectedIndicatorId)?.name ?? this.selectedIndicatorId;
  }
}
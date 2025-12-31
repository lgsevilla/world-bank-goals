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

  hovered: DataPoint | null = null;
  hoverX = 0;
  hoverY = 0;

  private readonly chart = { left: 40, top: 10, width: 550, height: 200 };
  private readonly viewBoxWidth = 600;

  private minX = 0;
  private maxX = 1;
  private minY = 0;
  private maxY = 1;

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
    this.hovered = null;

    this.wb.getIndicatorSeries(this.countryCode, this.selectedIndicatorId).subscribe({
      next: (data) => {
        this.series = (data ?? [])
          .filter((d) => d.value !== null && d.value !== undefined)
          .map((d) => ({ ...d, value: Number(d.value) })) as DataPoint[];

        if (this.series.length > 0) this.buildPath(this.series);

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


  buildPath(points: DataPoint[]): string {
    const { left, top, width, height } = this.chart;

    const xs = points.map((p) => p.year);
    const ys = points.map((p) => Number(p.value));

    this.minX = Math.min(...xs);
    this.maxX = Math.max(...xs);
    this.minY = Math.min(...ys);
    this.maxY = Math.max(...ys);

    const scaleX = (x: number) =>
      left + ((x - this.minX) / (this.maxX - this.minX || 1)) * width;

    const scaleY = (y: number) =>
      top + height - ((y - this.minY) / (this.maxY - this.minY || 1)) * height;

    return points
      .map((p, i) => {
        const x = scaleX(p.year);
        const y = scaleY(Number(p.value));
        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');
  }

  xFor(year: number): number {
    const { left, width } = this.chart;
    return left + ((year - this.minX) / (this.maxX - this.minX || 1)) * width;
  }

  yFor(value: number): number {
    const { top, height } = this.chart;
    return top + height - ((value - this.minY) / (this.maxY - this.minY || 1)) * height;
  }


  onMouseMove(evt: MouseEvent): void {
    if (!this.series.length) return;

    const svg = evt.currentTarget as SVGElement;
    const rect = svg.getBoundingClientRect();

    const xInViewBox =
      ((evt.clientX - rect.left) / rect.width) * this.viewBoxWidth;

    const plotX = xInViewBox - this.chart.left;
    const t = plotX / this.chart.width;
    const year = this.minX + t * (this.maxX - this.minX);

    let closest = this.series[0];
    let minDist = Math.abs(closest.year - year);

    for (const p of this.series) {
      const d = Math.abs(p.year - year);
      if (d < minDist) {
        closest = p;
        minDist = d;
      }
    }

    this.hovered = closest;
    this.hoverX = this.xFor(closest.year);
    this.hoverY = this.yFor(Number(closest.value));
  }

  onMouseLeave(): void {
    this.hovered = null;
  }
}
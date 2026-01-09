import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { DataPoint } from '../../models/data-point';

type CleanPoint = { year: number; value: number };

@Component({
  selector: 'app-line-chart',
  standalone: false,
  templateUrl: './line-chart.html',
  styleUrls: ['./line-chart.css'],
})
export class LineChartComponent implements OnChanges {
  @Input() points: DataPoint[] = [];
  @Input() targetValue: number | null = null;

  @Input() title = '';
  @Input() subtitle = '';

  readonly viewBoxWidth = 600;
  readonly viewBoxHeight = 240;

  readonly chart = { left: 55, top: 15, width: 520, height: 170 };
  readonly xAxisY = this.chart.top + this.chart.height;
  readonly yAxisX = this.chart.left;

  cleanPoints: CleanPoint[] = [];
  pathD = '';

  minX = 0;
  maxX = 1;
  minY = 0;
  maxY = 1;

  yTicks: number[] = [];

  hovered: CleanPoint | null = null;
  hoverX = 0;
  hoverY = 0;

  ngOnChanges(_: SimpleChanges): void {
    this.cleanPoints = (this.points ?? [])
      .filter((p) => p.value !== null && p.value !== undefined && p.year !== null && p.year !== undefined)
      .map((p) => ({ year: Number(p.year), value: Number(p.value) }))
      .filter((p) => Number.isFinite(p.year) && Number.isFinite(p.value));

    this.hovered = null;

    if (!this.cleanPoints.length) {
      this.pathD = '';
      this.yTicks = [];
      return;
    }

    this.computeScale();
    this.pathD = this.buildPath();
    this.yTicks = this.buildYTicks(5);
  }

  private computeScale(): void {
    const xs = this.cleanPoints.map((p) => p.year);
    const ys = this.cleanPoints.map((p) => p.value);

    this.minX = Math.min(...xs);
    this.maxX = Math.max(...xs);

    this.minY = Math.min(...ys);
    this.maxY = Math.max(...ys);

    if (this.minX === this.maxX) this.maxX = this.minX + 1;
    if (this.minY === this.maxY) this.maxY = this.minY + 1;
  }

  xFor(year: number): number {
    const { left, width } = this.chart;
    return left + ((year - this.minX) / (this.maxX - this.minX || 1)) * width;
  }

  yFor(value: number): number {
    const { top, height } = this.chart;
    return top + height - ((value - this.minY) / (this.maxY - this.minY || 1)) * height;
  }

  private buildPath(): string {
    return this.cleanPoints
      .map((p, i) => {
        const x = this.xFor(p.year);
        const y = this.yFor(p.value);
        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');
  }

  private buildYTicks(count: number): number[] {
    if (count < 2) return [this.minY, this.maxY];
    const step = (this.maxY - this.minY) / (count - 1);
    const ticks: number[] = [];
    for (let i = 0; i < count; i++) ticks.push(this.minY + step * i);
    return ticks;
  }

  onMouseMove(evt: MouseEvent): void {
    if (!this.cleanPoints.length) return;

    const svg = evt.currentTarget as SVGSVGElement;
    const rect = svg.getBoundingClientRect();

    const xInViewBox = ((evt.clientX - rect.left) / rect.width) * this.viewBoxWidth;
    const clampedX = Math.max(this.chart.left, Math.min(this.chart.left + this.chart.width, xInViewBox));

    let closest = this.cleanPoints[0];
    let minDist = Math.abs(this.xFor(closest.year) - clampedX);

    for (const p of this.cleanPoints) {
      const d = Math.abs(this.xFor(p.year) - clampedX);
      if (d < minDist) {
        closest = p;
        minDist = d;
      }
    }

    this.setHovered(closest);
  }

  onMouseLeave(): void {
    this.hovered = null;
  }

  setHovered(p: CleanPoint): void {
    this.hovered = p;
    this.hoverX = this.xFor(p.year);
    this.hoverY = this.yFor(p.value);
  }

  formatValue(v: number): string {
    return new Intl.NumberFormat().format(Math.round(v));
  }

  get rangeText(): string {
    if (!this.cleanPoints.length) return '';
    return `${this.cleanPoints[0].year} → ${this.cleanPoints[this.cleanPoints.length - 1].year}`;
  }

  get latestText(): string {
    if (!this.cleanPoints.length) return '';
    const last = this.cleanPoints[this.cleanPoints.length - 1];
    return `${this.formatValue(last.value)} (${last.year})`;
  }
}
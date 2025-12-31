import { Component, Input, OnChanges, SimpleChanges } from '@angular/core';
import { DataPoint } from '../../models/data-point';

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

  hovered: DataPoint | null = null;
  hoverX = 0;
  hoverY = 0;

  readonly viewBoxWidth = 600;
  readonly viewBoxHeight = 240;
  readonly chart = { left: 40, top: 10, width: 550, height: 200 };

  private minX = 0;
  private maxX = 1;
  private minY = 0;
  private maxY = 1;

  pathD = '';
  cleanPoints: DataPoint[] = [];

  ngOnChanges(changes: SimpleChanges): void {
    this.cleanPoints = (this.points ?? [])
      .filter((p) => p.value !== null && p.value !== undefined)
      .map((p) => ({ ...p, value: Number(p.value) })) as DataPoint[];

    this.hovered = null;

    if (this.cleanPoints.length === 0) {
      this.pathD = '';
      return;
    }

    this.computeScale();
    this.pathD = this.buildPath();
  }

  private computeScale(): void {
    const xs = this.cleanPoints.map((p) => p.year);
    const ys = this.cleanPoints.map((p) => Number(p.value));

    this.minX = Math.min(...xs);
    this.maxX = Math.max(...xs);
    this.minY = Math.min(...ys);
    this.maxY = Math.max(...ys);

    if (this.minY === this.maxY) {
      this.maxY = this.minY + 1;
    }
    if (this.minX === this.maxX) {
      this.maxX = this.minX + 1;
    }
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
        const y = this.yFor(Number(p.value));
        return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
      })
      .join(' ');
  }

  onMouseMove(evt: MouseEvent): void {
    if (!this.cleanPoints.length) return;

    const svg = evt.currentTarget as SVGElement;
    const rect = svg.getBoundingClientRect();

    const xInViewBox =
      ((evt.clientX - rect.left) / rect.width) * this.viewBoxWidth;

    const plotX = xInViewBox - this.chart.left;
    const t = plotX / this.chart.width;
    const year = this.minX + t * (this.maxX - this.minX);

    let closest = this.cleanPoints[0];
    let minDist = Math.abs(closest.year - year);

    for (const p of this.cleanPoints) {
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

  get rangeText(): string {
    if (!this.cleanPoints.length) return '';
    return `${this.cleanPoints[0].year} → ${this.cleanPoints[this.cleanPoints.length - 1].year}`;
  }

  get latestText(): string {
    if (!this.cleanPoints.length) return '';
    const last = this.cleanPoints[this.cleanPoints.length - 1];
    return `${last.value} (${last.year})`;
  }
}
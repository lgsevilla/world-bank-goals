import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';
import { Country } from '../models/country';
import { DataPoint } from '../models/data-point';

@Injectable({
  providedIn: 'root',
})

export class WorldBankService {
  private http = inject(HttpClient);
  private readonly apiUrl = 'https://api.worldbank.org/v2';

  getCountries(): Observable<Country[]> {
    const url = `${this.apiUrl}/country?format=json&per_page=300`;
    return this.http.get<any>(url).pipe(
      map((response) => {
        const rows = response?.[1] ?? [];
        return rows.map((c: any) => ({
          id: c.id,
          name: c.name,
          region: c.region?.value,
          incomeLevel: c.incomeLevel?.value,
        } satisfies Country));
      })
    );
  }

  getIndicatorSeries(countryCode: string, indicatorId: string): Observable<DataPoint[]> {
    const url = `${this.apiUrl}/country/${countryCode}/indicator/${indicatorId}?format=json&per_page=60`;
    return this.http.get<any>(url).pipe(
      map((response) => {
        const rows = response?.[1] ?? [];
        return rows
          .filter((r: any) => r.date)
          .map((r: any) => ({
            year: Number(r.date),
            value: r.value,
          } satisfies DataPoint))
          .sort((a: DataPoint, b: DataPoint) => a.year - b.year);
      })
    );
  }

  getLatestIndicatorValue(countryCode: string, indicatorId: string): Observable<DataPoint | null> {
    return this.getIndicatorSeries(countryCode, indicatorId).pipe(
      map((series) => {
        for (let i = series.length - 1; i >= 0; i--) {
          const dp = series[i];
          if (dp.value !== null && dp.value !== undefined) {
            return dp;
          }
        }
        return null;
      })
    );
  }
}
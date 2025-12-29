import { Component, OnInit } from '@angular/core';
import { WorldBankService } from '../../services/world-bank';
import { Country } from '../../models/country';

@Component({
  selector: 'app-explore',
  standalone: false,
  templateUrl: './explore.html',
  styleUrl: './explore.css',
})
export class ExploreComponent implements OnInit {
  countries: Country[] = [];
  loading = true;
  error = '';

  constructor(private wb: WorldBankService) {}

  ngOnInit(): void {
    this.wb.getCountries().subscribe({
      next: (data) => {
        this.countries = data.slice(0, 20);;
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load countries.';
        this.loading = false;
      },
    });
  }
}

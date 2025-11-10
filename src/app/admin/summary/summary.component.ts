import { Component, OnInit } from '@angular/core';
import { AdminService, NpsSummaryDto } from 'src/app/core/services/admin.service';

@Component({
  selector: 'app-summary',
  templateUrl: './summary.component.html',
  styleUrls: ['./summary.component.css']
})
export class SummaryComponent implements OnInit {
  loading = true;
  summary?: NpsSummaryDto;
  errorMessage = '';

  constructor(private admin: AdminService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.errorMessage = '';
    this.admin.getSummary().subscribe({
      next: res => {
        this.loading = false;
        if (!res.success || !res.data) {
          this.errorMessage = res.message || 'No hay datos de encuestas activas.';
          return;
        }
        this.summary = res.data;
      },
      error: _ => {
        this.loading = false;
        this.errorMessage = 'No fue posible cargar el resumen.';
      }
    });
  }

  pct(n: number, total: number) { return total ? Math.round((n / total) * 100) : 0; }

  npsClass(nps?: number) {
    if (nps == null) return '';
    if (nps >= 50) return 'nps-green';
    if (nps >= 0)  return 'nps-amber';
    return 'nps-red';
  }
}

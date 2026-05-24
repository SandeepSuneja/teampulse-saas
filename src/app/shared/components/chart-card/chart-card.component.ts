import { Component, Input } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration, ChartType } from 'chart.js';

@Component({
  selector: 'app-chart-card',
  standalone: true,
  imports: [BaseChartDirective],
  template: `
    <div class="chart-card">
      <div class="chart-header">
        <h3>{{ title }}</h3>
        @if (subtitle) { <p>{{ subtitle }}</p> }
      </div>
      <div class="chart-body">
        <canvas baseChart
          [type]="type"
          [data]="data"
          [options]="chartOptions"
          [legend]="showLegend">
        </canvas>
      </div>
    </div>
  `,
  styles: [`
    .chart-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 1.25rem;
      height: 100%;
    }
    .chart-header h3 { margin: 0; font-size: 1rem; font-weight: 600; color: var(--text-primary); }
    .chart-header p { margin: 0.25rem 0 0; font-size: 0.8125rem; color: var(--text-muted); }
    .chart-body { margin-top: 1rem; position: relative; height: 280px; }
    canvas { max-height: 280px; }
  `]
})
export class ChartCardComponent {
  @Input({ required: true }) title!: string;
  @Input() subtitle = '';
  @Input({ required: true }) type!: ChartType;
  @Input({ required: true }) data!: ChartConfiguration['data'];
  @Input() showLegend = true;
  @Input() options: ChartConfiguration['options'] = {};

  get chartOptions(): ChartConfiguration['options'] {
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: this.showLegend, labels: { color: '#64748b', font: { size: 11 } } }
      },
      scales: this.type === 'pie' || this.type === 'doughnut' || this.type === 'radar' ? undefined : {
        x: { grid: { color: 'rgba(148,163,184,0.1)' }, ticks: { color: '#64748b', font: { size: 11 } } },
        y: { grid: { color: 'rgba(148,163,184,0.1)' }, ticks: { color: '#64748b', font: { size: 11 } }, beginAtZero: true }
      },
      ...this.options
    };
  }
}

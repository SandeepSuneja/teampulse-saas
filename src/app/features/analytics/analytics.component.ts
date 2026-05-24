import { Component } from '@angular/core';
import { ChartCardComponent } from '../../shared/components/chart-card/chart-card.component';
import { AnalyticsService } from '../../core/services/analytics.service';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [ChartCardComponent],
  template: `
    <div class="page">
      <header class="page-header">
        <div>
          <h1>Analytics</h1>
          <p>Deep dive into team performance metrics</p>
        </div>
        <div class="date-filter">
          @for (range of ranges; track range.value) {
            <button [class.active]="analytics.filter().dateRange === range.value" (click)="setRange(range.value)">{{ range.label }}</button>
          }
        </div>
      </header>

      <div class="charts-grid">
        <app-chart-card title="Velocity Over Time" type="line" [data]="velocityData" />
        <app-chart-card title="Performance Radar" type="radar" [data]="radarData" />
        <app-chart-card title="Member Comparison" type="bar" [data]="memberData" />
        <app-chart-card title="Utilization by Member" type="bar" [data]="utilizationData" />
        <app-chart-card title="Multi-Metric Trends" subtitle="Completion, Quality, Utilization" type="line" [data]="trendData" />
        <app-chart-card title="Priority Distribution" type="pie" [data]="priorityData" />
        <app-chart-card title="Hours Logged" type="bar" [data]="hoursData" />
        <app-chart-card title="Task Status" type="doughnut" [data]="statusData" />
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2rem; flex-wrap: wrap; gap: 1rem; }
    .page-header h1 { margin: 0; font-size: 1.75rem; }
    .page-header p { margin: 0.25rem 0 0; color: var(--text-muted); }
    .date-filter { display: flex; gap: 0.5rem; }
    .date-filter button { padding: 0.5rem 1rem; border: 1px solid var(--border); border-radius: 8px; background: var(--surface); cursor: pointer; font-size: 0.8125rem; }
    .date-filter button.active { background: var(--primary); color: white; border-color: var(--primary); }
    .charts-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 1.5rem; }
    @media (max-width: 900px) { .charts-grid { grid-template-columns: 1fr; } }
  `]
})
export class AnalyticsComponent {
  ranges = [
    { value: '7d' as const, label: '7 Days' },
    { value: '30d' as const, label: '30 Days' },
    { value: '90d' as const, label: '90 Days' },
    { value: 'year' as const, label: 'Year' }
  ];

  velocityData!: ReturnType<AnalyticsService['getVelocityChartData']>;
  radarData!: ReturnType<AnalyticsService['getPerformanceRadarData']>;
  memberData!: ReturnType<AnalyticsService['getMemberComparisonData']>;
  utilizationData!: ReturnType<AnalyticsService['getUtilizationData']>;
  trendData!: ReturnType<AnalyticsService['getTrendChartData']>;
  priorityData!: ReturnType<AnalyticsService['getPriorityDistribution']>;
  hoursData!: ReturnType<AnalyticsService['getHoursLoggedData']>;
  statusData!: ReturnType<AnalyticsService['getCompletionChartData']>;

  constructor(public analytics: AnalyticsService) {
    this.refreshCharts();
  }

  setRange(value: '7d' | '30d' | '90d' | 'year'): void {
    this.analytics.setFilter({ dateRange: value });
    this.refreshCharts();
  }

  private refreshCharts(): void {
    this.velocityData = this.analytics.getVelocityChartData();
    this.radarData = this.analytics.getPerformanceRadarData();
    this.memberData = this.analytics.getMemberComparisonData();
    this.utilizationData = this.analytics.getUtilizationData();
    this.trendData = this.analytics.getTrendChartData();
    this.priorityData = this.analytics.getPriorityDistribution();
    this.hoursData = this.analytics.getHoursLoggedData();
    this.statusData = this.analytics.getCompletionChartData();
  }
}

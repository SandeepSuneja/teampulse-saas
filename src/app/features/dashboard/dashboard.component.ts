import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StatCardComponent } from '../../shared/components/stat-card/stat-card.component';
import { ChartCardComponent } from '../../shared/components/chart-card/chart-card.component';
import { AnalyticsService } from '../../core/services/analytics.service';
import { TeamService } from '../../core/services/team.service';
import { TaskService } from '../../core/services/task.service';
import { ScenarioService } from '../../core/services/scenario.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [StatCardComponent, ChartCardComponent, RouterLink],
  template: `
    <div class="page">
      <header class="page-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back, {{ auth.currentUser()?.name }}. Here's your team overview.</p>
        </div>
        <a routerLink="/tasks" class="btn-primary">+ Log Task</a>
      </header>

      <div class="kpi-grid">
        @for (kpi of analytics.kpis(); track kpi.id) {
          <app-stat-card
            [label]="kpi.label"
            [value]="kpi.value"
            [icon]="kpi.icon"
            [change]="kpi.change"
            [changeLabel]="kpi.changeLabel"
            [trend]="kpi.trend" />
        }
      </div>

      <div class="charts-row">
        <app-chart-card title="Sprint Velocity Trend" subtitle="Tasks completed per sprint" type="line" [data]="velocityData" />
        <app-chart-card title="Task Status Distribution" type="doughnut" [data]="statusData" [showLegend]="true" />
      </div>

      <div class="bottom-row">
        <div class="panel">
          <h3>Active Performance Alerts</h3>
          @for (scenario of scenarios.activeScenarios().slice(0, 4); track scenario.id) {
            <a [routerLink]="['/scenarios']" class="alert-item" [class]="'severity-' + scenario.severity">
              <span class="alert-title">{{ scenario.title }}</span>
              <span class="alert-metric">{{ scenario.metric }}: {{ scenario.currentValue }}</span>
            </a>
          } @empty {
            <p class="empty">No active alerts — team is performing well!</p>
          }
        </div>

        <div class="panel">
          <h3>Top Performers</h3>
          @for (member of team.getTopPerformers(); track member.id) {
            <div class="member-row">
              <div class="member-avatar">{{ member.avatar }}</div>
              <div class="member-info">
                <span class="member-name">{{ member.name }}</span>
                <span class="member-role">{{ member.role }}</span>
              </div>
              <div class="member-score">{{ member.performanceScore }}</div>
            </div>
          }
        </div>

        <div class="panel">
          <h3>Recent Tasks</h3>
          @for (task of recentTasks; track task.id) {
            <div class="task-row">
              <span class="task-title">{{ task.title }}</span>
              <span class="task-status" [class]="task.status">{{ task.status }}</span>
            </div>
          }
        </div>
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2rem; }
    .page-header h1 { margin: 0; font-size: 1.75rem; font-weight: 700; }
    .page-header p { margin: 0.25rem 0 0; color: var(--text-muted); font-size: 0.875rem; }
    .btn-primary { padding: 0.625rem 1.25rem; background: var(--primary); color: white; border-radius: 8px; text-decoration: none; font-size: 0.875rem; font-weight: 600; }
    .kpi-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 1.5rem; }
    .charts-row { display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem; margin-bottom: 1.5rem; }
    .bottom-row { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.5rem; }
    .panel { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.25rem; }
    .panel h3 { margin: 0 0 1rem; font-size: 0.9375rem; font-weight: 600; }
    .alert-item { display: flex; flex-direction: column; padding: 0.75rem; border-radius: 8px; margin-bottom: 0.5rem; text-decoration: none; border-left: 3px solid; }
    .alert-item.severity-critical { background: #fef2f2; border-color: #ef4444; }
    .alert-item.severity-high { background: #fff7ed; border-color: #f59e0b; }
    .alert-item.severity-medium { background: #fefce8; border-color: #eab308; }
    .alert-item.severity-low { background: #f0fdf4; border-color: #10b981; }
    .alert-title { font-size: 0.8125rem; font-weight: 600; color: var(--text-primary); }
    .alert-metric { font-size: 0.75rem; color: var(--text-muted); margin-top: 0.25rem; }
    .member-row, .task-row { display: flex; align-items: center; gap: 0.75rem; padding: 0.5rem 0; border-bottom: 1px solid var(--border); }
    .member-row:last-child, .task-row:last-child { border-bottom: none; }
    .member-avatar { width: 32px; height: 32px; border-radius: 50%; background: var(--primary-light); color: var(--primary); display: flex; align-items: center; justify-content: center; font-size: 0.6875rem; font-weight: 600; }
    .member-info { flex: 1; display: flex; flex-direction: column; }
    .member-name { font-size: 0.8125rem; font-weight: 500; }
    .member-role { font-size: 0.75rem; color: var(--text-muted); }
    .member-score { font-size: 1rem; font-weight: 700; color: var(--primary); }
    .task-title { flex: 1; font-size: 0.8125rem; }
    .task-status { font-size: 0.6875rem; padding: 0.125rem 0.5rem; border-radius: 999px; text-transform: capitalize; background: var(--bg); }
    .task-status.done { background: #dcfce7; color: #166534; }
    .task-status.blocked { background: #fee2e2; color: #991b1b; }
    .task-status.in-progress { background: #dbeafe; color: #1e40af; }
    .empty { font-size: 0.8125rem; color: var(--text-muted); }
    @media (max-width: 1200px) { .charts-row, .bottom-row { grid-template-columns: 1fr; } }
  `]
})
export class DashboardComponent {
  velocityData: ReturnType<AnalyticsService['getVelocityChartData']>;
  statusData: ReturnType<AnalyticsService['getCompletionChartData']>;
  recentTasks;

  constructor(
    public analytics: AnalyticsService,
    public team: TeamService,
    public taskService: TaskService,
    public scenarios: ScenarioService,
    public auth: AuthService
  ) {
    this.velocityData = this.analytics.getVelocityChartData();
    this.statusData = this.analytics.getCompletionChartData();
    this.recentTasks = this.taskService.allTasks().slice(0, 5);
  }
}

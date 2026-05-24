import { Component } from '@angular/core';
import { DatePipe } from '@angular/common';
import { AnalyticsService } from '../../core/services/analytics.service';
import { TeamService } from '../../core/services/team.service';
import { TaskService } from '../../core/services/task.service';
import { ScenarioService } from '../../core/services/scenario.service';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [DatePipe],
  template: `
    <div class="page">
      <header class="page-header">
        <div>
          <h1>Reports</h1>
          <p>Generate and export performance reports</p>
        </div>
        <button class="btn-primary" (click)="exportReport()">Export Report</button>
      </header>

      <div class="report-sections">
        <section class="report-card">
          <h3>Executive Summary</h3>
          <div class="summary-grid">
            <div class="item"><label>Team Size</label><span>{{ team.metrics().totalMembers }}</span></div>
            <div class="item"><label>Avg Performance</label><span>{{ team.metrics().avgPerformance }}/100</span></div>
            <div class="item"><label>Sprint Velocity</label><span>{{ team.metrics().velocity }} pts</span></div>
            <div class="item"><label>Completion Rate</label><span>{{ team.metrics().completionRate }}%</span></div>
            <div class="item"><label>Overdue Tasks</label><span>{{ team.metrics().overdueTasks }}</span></div>
            <div class="item"><label>Active Alerts</label><span>{{ scenarios.activeScenarios().length }}</span></div>
          </div>
        </section>

        <section class="report-card">
          <h3>Task Breakdown</h3>
          <table>
            <thead><tr><th>Status</th><th>Count</th><th>%</th></tr></thead>
            <tbody>
              @for (row of taskBreakdown; track row.status) {
                <tr><td>{{ row.status }}</td><td>{{ row.count }}</td><td>{{ row.pct }}%</td></tr>
              }
            </tbody>
          </table>
        </section>

        <section class="report-card">
          <h3>Member Performance Rankings</h3>
          <table>
            <thead><tr><th>Rank</th><th>Name</th><th>Score</th><th>Tasks Done</th><th>Utilization</th></tr></thead>
            <tbody>
              @for (member of rankedMembers; track member.id; let i = $index) {
                <tr>
                  <td>{{ i + 1 }}</td>
                  <td>{{ member.name }}</td>
                  <td>{{ member.performanceScore }}</td>
                  <td>{{ member.tasksCompleted }}</td>
                  <td>{{ member.utilizationRate }}%</td>
                </tr>
              }
            </tbody>
          </table>
        </section>

        <section class="report-card">
          <h3>Scenario Action Log</h3>
          @if (scenarios.getAppliedActions().length) {
            <table>
              <thead><tr><th>Scenario</th><th>Solution Applied</th><th>Date</th></tr></thead>
              <tbody>
                @for (action of scenarios.getAppliedActions(); track action.scenarioId + action.solutionId) {
                  <tr>
                    <td>{{ getScenarioTitle(action.scenarioId) }}</td>
                    <td>{{ getSolutionTitle(action.scenarioId, action.solutionId) }}</td>
                    <td>{{ action.appliedAt | date:'medium' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          } @else {
            <p class="empty">No solutions applied yet. Visit Scenarios to take action.</p>
          }
        </section>
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 2rem; }
    .page-header h1 { margin: 0; font-size: 1.75rem; }
    .btn-primary { padding: 0.625rem 1.25rem; background: var(--primary); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; }
    .report-sections { display: flex; flex-direction: column; gap: 1.5rem; }
    .report-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.25rem; }
    .report-card h3 { margin: 0 0 1rem; font-size: 1rem; }
    .summary-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 1rem; }
    .item { display: flex; flex-direction: column; gap: 0.25rem; }
    .item label { font-size: 0.75rem; color: var(--text-muted); }
    .item span { font-size: 1.25rem; font-weight: 700; color: var(--primary); }
    table { width: 100%; border-collapse: collapse; font-size: 0.875rem; }
    th, td { padding: 0.625rem; text-align: left; border-bottom: 1px solid var(--border); }
    th { font-weight: 600; color: var(--text-muted); font-size: 0.75rem; text-transform: uppercase; }
    .empty { color: var(--text-muted); font-size: 0.875rem; }
  `]
})
export class ReportsComponent {
  taskBreakdown: { status: string; count: number; pct: number }[];
  rankedMembers;

  constructor(
    public team: TeamService,
    public tasks: TaskService,
    public scenarios: ScenarioService,
    private analytics: AnalyticsService
  ) {
    const stats = tasks.taskStats();
    const total = stats.total || 1;
    this.taskBreakdown = [
      { status: 'To Do', count: stats.todo, pct: Math.round((stats.todo / total) * 100) },
      { status: 'In Progress', count: stats.inProgress, pct: Math.round((stats.inProgress / total) * 100) },
      { status: 'Review', count: stats.review, pct: Math.round((stats.review / total) * 100) },
      { status: 'Done', count: stats.done, pct: Math.round((stats.done / total) * 100) },
      { status: 'Blocked', count: stats.blocked, pct: Math.round((stats.blocked / total) * 100) }
    ];
    this.rankedMembers = [...team.members()].sort((a, b) => b.performanceScore - a.performanceScore);
  }

  getScenarioTitle(id: string): string {
    return this.scenarios.getScenarioById(id)?.title ?? id;
  }

  getSolutionTitle(scenarioId: string, solutionId: string): string {
    const scenario = this.scenarios.getScenarioById(scenarioId);
    return scenario?.solutions.find((s) => s.id === solutionId)?.title ?? solutionId;
  }

  exportReport(): void {
    const report = {
      generatedAt: new Date().toISOString(),
      metrics: this.team.metrics(),
      taskStats: this.tasks.taskStats(),
      members: this.rankedMembers,
      scenarios: this.scenarios.allScenarios().map((s) => ({ title: s.title, status: s.status, severity: s.severity })),
      actions: this.scenarios.getAppliedActions()
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `teampulse-report-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }
}

import { Component, signal } from '@angular/core';
import { ScenarioService } from '../../core/services/scenario.service';
import { TeamService } from '../../core/services/team.service';
import { AuthService } from '../../core/services/auth.service';
import { PerformanceScenario, ScenarioSolution } from '../../core/models/scenario.model';

@Component({
  selector: 'app-scenarios',
  standalone: true,
  template: `
    <div class="page">
      <header class="page-header">
        <div>
          <h1>Performance Scenarios</h1>
          <p>Detected issues with interactive solutions — apply actions to improve team performance</p>
        </div>
        <button class="btn-secondary" (click)="scenarios.resetScenarios()">Reset Scenarios</button>
      </header>

      <div class="summary-bar">
        <span class="pill critical">{{ criticalCount }} Critical/High</span>
        <span class="pill active">{{ scenarios.activeScenarios().length }} Active</span>
        <span class="pill resolved">{{ resolvedCount }} Resolved</span>
      </div>

      <div class="scenario-list">
        @for (scenario of scenarios.allScenarios(); track scenario.id) {
          <article class="scenario-card" [class]="'status-' + scenario.status + ' severity-' + scenario.severity">
            <div class="scenario-header" (click)="toggleExpand(scenario.id)">
              <div class="scenario-title">
                <span class="severity-badge" [class]="scenario.severity">{{ scenario.severity }}</span>
                <h3>{{ scenario.title }}</h3>
                <span class="status-tag" [class]="scenario.status">{{ scenario.status }}</span>
              </div>
              <div class="scenario-metrics">
                <span>{{ scenario.metric }}: <strong>{{ scenario.currentValue }}</strong> (threshold: {{ scenario.threshold }})</span>
                <span class="trend" [class]="scenario.trend">{{ trendIcon(scenario.trend) }} {{ scenario.trend }}</span>
              </div>
              <span class="expand-icon">{{ expanded() === scenario.id ? '▼' : '▶' }}</span>
            </div>

            @if (expanded() === scenario.id) {
              <div class="scenario-body">
                <p class="description">{{ scenario.description }}</p>

                @if (scenario.affectedMembers.length) {
                  <div class="affected">
                    <strong>Affected:</strong>
                    @for (uid of scenario.affectedMembers; track uid) {
                      <span class="member-chip">{{ getMemberName(uid) }}</span>
                    }
                  </div>
                }

                <h4>Interactive Solutions</h4>
                <div class="solutions-grid">
                  @for (solution of scenario.solutions; track solution.id) {
                    <div class="solution-card" [class.applied]="isApplied(scenario, solution.id)">
                      <div class="solution-header">
                        <span class="category" [class]="solution.category">{{ solution.category }}</span>
                        <span class="effort" [class]="solution.effort">{{ solution.effort }} effort</span>
                      </div>
                      <h5>{{ solution.title }}</h5>
                      <p>{{ solution.description }}</p>
                      <ul>
                        @for (step of solution.steps; track step) {
                          <li>{{ step }}</li>
                        }
                      </ul>
                      <p class="impact">Expected impact: {{ solution.impact }}</p>
                      @if (isApplied(scenario, solution.id)) {
                        <span class="applied-badge">Applied</span>
                      } @else {
                        <button class="btn-apply" (click)="applySolution(scenario, solution)">Apply Solution</button>
                      }
                    </div>
                  }
                </div>

                <div class="scenario-actions">
                  @if (scenario.status !== 'resolved') {
                    <button class="btn-dismiss" (click)="dismiss(scenario.id)">Mark as Resolved</button>
                  }
                </div>
              </div>
            }
          </article>
        }
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem; flex-wrap: wrap; gap: 1rem; }
    .page-header h1 { margin: 0; font-size: 1.75rem; }
    .page-header p { margin: 0.25rem 0 0; color: var(--text-muted); font-size: 0.875rem; max-width: 600px; }
    .btn-secondary { padding: 0.5rem 1rem; border: 1px solid var(--border); border-radius: 8px; background: var(--surface); cursor: pointer; }
    .summary-bar { display: flex; gap: 0.75rem; margin-bottom: 1.5rem; }
    .pill { padding: 0.375rem 0.875rem; border-radius: 999px; font-size: 0.8125rem; font-weight: 500; }
    .pill.critical { background: #fee2e2; color: #991b1b; }
    .pill.active { background: #fef3c7; color: #92400e; }
    .pill.resolved { background: #dcfce7; color: #166534; }
    .scenario-list { display: flex; flex-direction: column; gap: 1rem; }
    .scenario-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; }
    .scenario-card.severity-critical { border-left: 4px solid #ef4444; }
    .scenario-card.severity-high { border-left: 4px solid #f59e0b; }
    .scenario-card.severity-medium { border-left: 4px solid #eab308; }
    .scenario-card.severity-low { border-left: 4px solid #10b981; }
    .scenario-header { padding: 1.25rem; cursor: pointer; display: grid; grid-template-columns: 1fr auto; gap: 0.5rem; align-items: center; }
    .scenario-header:hover { background: var(--surface-hover); }
    .scenario-title { display: flex; align-items: center; gap: 0.75rem; flex-wrap: wrap; }
    .scenario-title h3 { margin: 0; font-size: 1rem; }
    .severity-badge, .status-tag { font-size: 0.6875rem; padding: 0.125rem 0.5rem; border-radius: 999px; text-transform: uppercase; font-weight: 600; }
    .severity-badge.critical { background: #fee2e2; color: #991b1b; }
    .severity-badge.high { background: #ffedd5; color: #9a3412; }
    .severity-badge.medium { background: #fef9c3; color: #854d0e; }
    .severity-badge.low { background: #dcfce7; color: #166534; }
    .status-tag.active { background: #dbeafe; color: #1e40af; }
    .status-tag.resolved { background: #dcfce7; color: #166534; }
    .status-tag.monitoring { background: #f3e8ff; color: #6b21a8; }
    .scenario-metrics { font-size: 0.8125rem; color: var(--text-muted); display: flex; gap: 1rem; grid-column: 1 / -1; }
    .trend.up { color: var(--danger); }
    .trend.down { color: var(--danger); }
    .expand-icon { color: var(--text-muted); }
    .scenario-body { padding: 0 1.25rem 1.25rem; border-top: 1px solid var(--border); }
    .description { font-size: 0.875rem; color: var(--text-muted); margin: 1rem 0; }
    .affected { margin-bottom: 1rem; font-size: 0.8125rem; }
    .member-chip { display: inline-block; background: var(--primary-light); color: var(--primary); padding: 0.125rem 0.5rem; border-radius: 999px; margin-left: 0.5rem; font-size: 0.75rem; }
    .scenario-body h4 { margin: 1rem 0 0.75rem; font-size: 0.9375rem; }
    .solutions-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 1rem; }
    .solution-card { border: 1px solid var(--border); border-radius: 8px; padding: 1rem; position: relative; }
    .solution-card.applied { border-color: var(--success); background: #f0fdf4; }
    .solution-header { display: flex; gap: 0.5rem; margin-bottom: 0.5rem; }
    .category, .effort { font-size: 0.6875rem; padding: 0.125rem 0.375rem; border-radius: 4px; text-transform: capitalize; }
    .category.process { background: #dbeafe; color: #1e40af; }
    .category.people { background: #fce7f3; color: #9d174d; }
    .category.tools { background: #e0e7ff; color: #3730a3; }
    .category.planning { background: #fef3c7; color: #92400e; }
    .effort.low { background: #dcfce7; color: #166534; }
    .effort.medium { background: #fef9c3; color: #854d0e; }
    .effort.high { background: #fee2e2; color: #991b1b; }
    .solution-card h5 { margin: 0 0 0.5rem; font-size: 0.875rem; }
    .solution-card p { margin: 0 0 0.5rem; font-size: 0.8125rem; color: var(--text-muted); }
    .solution-card ul { margin: 0 0 0.75rem; padding-left: 1.25rem; font-size: 0.8125rem; }
    .impact { font-size: 0.75rem; color: var(--success); font-weight: 500; margin-bottom: 0.75rem !important; }
    .btn-apply { width: 100%; padding: 0.5rem; background: var(--primary); color: white; border: none; border-radius: 6px; cursor: pointer; font-size: 0.8125rem; font-weight: 600; }
    .btn-apply:hover { background: var(--primary-dark); }
    .applied-badge { display: block; text-align: center; color: var(--success); font-weight: 600; font-size: 0.8125rem; }
    .scenario-actions { margin-top: 1rem; }
    .btn-dismiss { padding: 0.5rem 1rem; border: 1px solid var(--border); border-radius: 8px; background: transparent; cursor: pointer; font-size: 0.8125rem; }
  `]
})
export class ScenariosComponent {
  expanded = signal<string | null>(null);

  constructor(
    public scenarios: ScenarioService,
    private team: TeamService,
    private auth: AuthService
  ) {}

  get criticalCount(): number {
    return this.scenarios.allScenarios().filter((s) => s.severity === 'critical' || s.severity === 'high').length;
  }

  get resolvedCount(): number {
    return this.scenarios.allScenarios().filter((s) => s.status === 'resolved').length;
  }

  toggleExpand(id: string): void {
    this.expanded.set(this.expanded() === id ? null : id);
  }

  trendIcon(trend: string): string {
    return trend === 'up' ? '↑' : trend === 'down' ? '↓' : '→';
  }

  getMemberName(userId: string): string {
    return this.team.getMemberById(userId)?.name ?? userId;
  }

  isApplied(scenario: PerformanceScenario, solutionId: string): boolean {
    return scenario.appliedSolutionIds.includes(solutionId);
  }

  applySolution(scenario: PerformanceScenario, solution: ScenarioSolution): void {
    const user = this.auth.currentUser();
    if (user) {
      this.scenarios.applySolution(scenario.id, solution.id, user.id, `Applied: ${solution.title}`);
    }
  }

  dismiss(id: string): void {
    this.scenarios.dismissScenario(id);
  }
}

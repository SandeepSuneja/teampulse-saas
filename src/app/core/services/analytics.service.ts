import { Injectable, computed, signal } from '@angular/core';
import { KpiMetric, AnalyticsFilter } from '../models/analytics.model';
import { TeamService } from './team.service';
import { TaskService } from './task.service';
import { ScenarioService } from './scenario.service';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  filter = signal<AnalyticsFilter>({ dateRange: '30d' });

  kpis = computed((): KpiMetric[] => {
    const metrics = this.teamService.metrics();
    const stats = this.taskService.taskStats();
    const activeScenarios = this.scenarioService.activeScenarios().length;
    return [
      { id: 'velocity', label: 'Sprint Velocity', value: metrics.velocity, change: -12, changeLabel: 'vs last sprint', icon: '⚡', trend: 'down', format: 'number' },
      { id: 'completion', label: 'Completion Rate', value: `${stats.completionRate}%`, change: -5, changeLabel: 'vs target', icon: '✅', trend: 'down', format: 'percent' },
      { id: 'performance', label: 'Avg Performance', value: metrics.avgPerformance, change: 3, changeLabel: 'vs last month', icon: '📊', trend: 'up', format: 'number' },
      { id: 'overdue', label: 'Overdue Tasks', value: stats.overdue, change: 2, changeLabel: 'new this week', icon: '⏰', trend: 'down', format: 'number' },
      { id: 'blocked', label: 'Blocked Tasks', value: stats.blocked, change: 1, changeLabel: 'needs attention', icon: '🚫', trend: 'down', format: 'number' },
      { id: 'scenarios', label: 'Active Alerts', value: activeScenarios, change: 0, changeLabel: 'scenarios detected', icon: '🔔', trend: 'neutral', format: 'number' }
    ];
  });

  constructor(
    private teamService: TeamService,
    private taskService: TaskService,
    private scenarioService: ScenarioService
  ) {}

  setFilter(filter: Partial<AnalyticsFilter>): void {
    this.filter.update((f) => ({ ...f, ...filter }));
  }

  getVelocityChartData() {
    const history = this.teamService.getPerformanceHistory();
    const range = this.filter().dateRange;
    const slice = range === '7d' ? 7 : range === '30d' ? 30 : range === '90d' ? 90 : history.length;
    const data = history.slice(-slice);
    return {
      labels: data.map((d) => d.date.slice(5)),
      datasets: [{ label: 'Velocity', data: data.map((d) => Math.round(d.velocity)), borderColor: '#6366f1', backgroundColor: 'rgba(99,102,241,0.1)', fill: true, tension: 0.4 }]
    };
  }

  getCompletionChartData() {
    const stats = this.taskService.taskStats();
    return {
      labels: ['To Do', 'In Progress', 'Review', 'Done', 'Blocked'],
      datasets: [{ data: [stats.todo, stats.inProgress, stats.review, stats.done, stats.blocked], backgroundColor: ['#94a3b8', '#6366f1', '#f59e0b', '#10b981', '#ef4444'] }]
    };
  }

  getPerformanceRadarData() {
    const members = this.teamService.members();
    const avg = (key: keyof typeof members[0]) =>
      Math.round(members.reduce((s, m) => s + (m[key] as number), 0) / members.length);
    return {
      labels: ['Performance', 'Quality', 'Collaboration', 'Utilization', 'Speed'],
      datasets: [{
        label: 'Team Average',
        data: [avg('performanceScore'), avg('qualityScore'), avg('collaborationScore'), avg('utilizationRate'), Math.round(100 - avg('avgCompletionDays') * 10)],
        backgroundColor: 'rgba(99,102,241,0.2)',
        borderColor: '#6366f1',
        pointBackgroundColor: '#6366f1'
      }]
    };
  }

  getMemberComparisonData() {
    const members = this.teamService.members();
    return {
      labels: members.map((m) => m.name.split(' ')[0]),
      datasets: [
        { label: 'Performance', data: members.map((m) => m.performanceScore), backgroundColor: '#6366f1' },
        { label: 'Quality', data: members.map((m) => m.qualityScore), backgroundColor: '#10b981' }
      ]
    };
  }

  getUtilizationData() {
    const members = this.teamService.members();
    return {
      labels: members.map((m) => m.name.split(' ')[0]),
      datasets: [{
        label: 'Utilization %',
        data: members.map((m) => m.utilizationRate),
        backgroundColor: members.map((m) => m.utilizationRate > 90 ? '#ef4444' : m.utilizationRate > 80 ? '#f59e0b' : '#10b981')
      }]
    };
  }

  getTrendChartData() {
    const history = this.teamService.getPerformanceHistory();
    const data = history.slice(-14);
    return {
      labels: data.map((d) => d.date.slice(5)),
      datasets: [
        { label: 'Completion Rate', data: data.map((d) => Math.round(d.completionRate)), borderColor: '#10b981', tension: 0.4 },
        { label: 'Quality Score', data: data.map((d) => Math.round(d.qualityScore)), borderColor: '#6366f1', tension: 0.4 },
        { label: 'Utilization', data: data.map((d) => Math.round(d.utilization)), borderColor: '#f59e0b', tension: 0.4 }
      ]
    };
  }

  getPriorityDistribution() {
    const tasks = this.taskService.allTasks();
    const counts = { low: 0, medium: 0, high: 0, critical: 0 };
    tasks.forEach((t) => counts[t.priority]++);
    return {
      labels: ['Low', 'Medium', 'High', 'Critical'],
      datasets: [{ data: [counts.low, counts.medium, counts.high, counts.critical], backgroundColor: ['#94a3b8', '#6366f1', '#f59e0b', '#ef4444'] }]
    };
  }

  getHoursLoggedData() {
    const logs = this.taskService.allLogs();
    const byDay: Record<string, number> = {};
    logs.forEach((l) => {
      const day = l.loggedAt.split('T')[0].slice(5);
      byDay[day] = (byDay[day] ?? 0) + l.hours;
    });
    const labels = Object.keys(byDay);
    return {
      labels,
      datasets: [{ label: 'Hours Logged', data: labels.map((l) => byDay[l]), backgroundColor: '#6366f1' }]
    };
  }
}

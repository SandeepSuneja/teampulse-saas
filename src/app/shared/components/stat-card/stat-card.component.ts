import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="stat-card" [class.trend-up]="trend === 'up'" [class.trend-down]="trend === 'down'">
      <div class="stat-icon">{{ icon }}</div>
      <div class="stat-body">
        <span class="stat-label">{{ label }}</span>
        <span class="stat-value">{{ value }}</span>
        <span class="stat-change" [class.positive]="change > 0 && trend !== 'down'" [class.negative]="change < 0 || trend === 'down'">
          @if (change !== 0) {
            {{ change > 0 ? '+' : '' }}{{ change }}% {{ changeLabel }}
          } @else {
            {{ changeLabel }}
          }
        </span>
      </div>
    </div>
  `,
  styles: [`
    .stat-card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: 12px;
      padding: 1.25rem;
      display: flex;
      gap: 1rem;
      align-items: flex-start;
      transition: box-shadow 0.2s, transform 0.2s;
    }
    .stat-card:hover { box-shadow: var(--shadow-md); transform: translateY(-2px); }
    .stat-icon { font-size: 1.75rem; line-height: 1; }
    .stat-body { display: flex; flex-direction: column; gap: 0.25rem; }
    .stat-label { font-size: 0.8125rem; color: var(--text-muted); font-weight: 500; }
    .stat-value { font-size: 1.75rem; font-weight: 700; color: var(--text-primary); line-height: 1.2; }
    .stat-change { font-size: 0.75rem; color: var(--text-muted); }
    .stat-change.positive { color: var(--success); }
    .stat-change.negative { color: var(--danger); }
  `]
})
export class StatCardComponent {
  @Input({ required: true }) label!: string;
  @Input({ required: true }) value!: string | number;
  @Input() icon = '📊';
  @Input() change = 0;
  @Input() changeLabel = '';
  @Input() trend: 'up' | 'down' | 'neutral' = 'neutral';
}

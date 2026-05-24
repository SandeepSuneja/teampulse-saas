export interface ChartDataset {
  label: string;
  data: number[];
  backgroundColor?: string | string[];
  borderColor?: string | string[];
  fill?: boolean;
  tension?: number;
}

export interface KpiMetric {
  id: string;
  label: string;
  value: number | string;
  change: number;
  changeLabel: string;
  icon: string;
  trend: 'up' | 'down' | 'neutral';
  format: 'number' | 'percent' | 'days' | 'hours';
}

export interface AnalyticsFilter {
  dateRange: '7d' | '30d' | '90d' | 'year';
  teamId?: string;
  projectId?: string;
}

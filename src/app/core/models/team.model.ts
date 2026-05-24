export interface TeamMember {
  id: string;
  userId: string;
  name: string;
  role: string;
  department: string;
  avatar: string;
  performanceScore: number;
  tasksCompleted: number;
  tasksInProgress: number;
  avgCompletionDays: number;
  utilizationRate: number;
  qualityScore: number;
  collaborationScore: number;
  status: 'active' | 'away' | 'offline';
}

export interface TeamMetrics {
  totalMembers: number;
  avgPerformance: number;
  completionRate: number;
  velocity: number;
  blockedTasks: number;
  overdueTasks: number;
  sprintProgress: number;
}

export interface PerformanceSnapshot {
  date: string;
  velocity: number;
  completionRate: number;
  qualityScore: number;
  utilization: number;
}

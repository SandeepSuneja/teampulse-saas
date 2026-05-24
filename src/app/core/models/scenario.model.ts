export type ScenarioSeverity = 'low' | 'medium' | 'high' | 'critical';
export type ScenarioStatus = 'active' | 'resolved' | 'monitoring';

export interface ScenarioSolution {
  id: string;
  title: string;
  description: string;
  steps: string[];
  impact: string;
  effort: 'low' | 'medium' | 'high';
  category: 'process' | 'people' | 'tools' | 'planning';
}

export interface PerformanceScenario {
  id: string;
  title: string;
  description: string;
  severity: ScenarioSeverity;
  status: ScenarioStatus;
  detectedAt: string;
  metric: string;
  currentValue: number;
  threshold: number;
  trend: 'up' | 'down' | 'stable';
  affectedMembers: string[];
  solutions: ScenarioSolution[];
  appliedSolutionIds: string[];
}

export interface AppliedAction {
  scenarioId: string;
  solutionId: string;
  appliedAt: string;
  appliedBy: string;
  notes: string;
}

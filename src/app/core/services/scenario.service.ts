import { Injectable, signal, computed } from '@angular/core';
import { PerformanceScenario, AppliedAction } from '../models/scenario.model';
import { SeedService } from './seed.service';
import { StorageService } from './storage.service';

const ACTIONS_KEY = 'teampulse_actions';

@Injectable({ providedIn: 'root' })
export class ScenarioService {
  private scenarios = signal<PerformanceScenario[]>([]);
  private actions = signal<AppliedAction[]>([]);

  allScenarios = computed(() => this.scenarios());
  activeScenarios = computed(() => this.scenarios().filter((s) => s.status === 'active'));
  criticalScenarios = computed(() => this.scenarios().filter((s) => s.severity === 'critical' || s.severity === 'high'));

  constructor(
    private seed: SeedService,
    private storage: StorageService
  ) {
    this.scenarios.set(this.seed.getScenarios());
    this.actions.set(this.storage.get<AppliedAction[]>(ACTIONS_KEY) ?? []);
  }

  getScenarioById(id: string): PerformanceScenario | undefined {
    return this.scenarios().find((s) => s.id === id);
  }

  applySolution(scenarioId: string, solutionId: string, userId: string, notes = ''): void {
    const updated = this.scenarios().map((s) => {
      if (s.id !== scenarioId) return s;
      const appliedIds = [...s.appliedSolutionIds, solutionId];
      const allApplied = s.solutions.every((sol) => appliedIds.includes(sol.id));
      return {
        ...s,
        appliedSolutionIds: appliedIds,
        status: allApplied ? 'resolved' as const : 'monitoring' as const
      };
    });
    this.scenarios.set(updated);
    this.seed.saveScenarios(updated);

    const action: AppliedAction = {
      scenarioId,
      solutionId,
      appliedAt: new Date().toISOString(),
      appliedBy: userId,
      notes
    };
    const updatedActions = [...this.actions(), action];
    this.actions.set(updatedActions);
    this.storage.set(ACTIONS_KEY, updatedActions);
  }

  dismissScenario(id: string): void {
    const updated = this.scenarios().map((s) =>
      s.id === id ? { ...s, status: 'resolved' as const } : s
    );
    this.scenarios.set(updated);
    this.seed.saveScenarios(updated);
  }

  getAppliedActions(): AppliedAction[] {
    return this.actions();
  }

  resetScenarios(): void {
    const defaults = this.seed.getScenarios();
    this.scenarios.set(defaults);
    this.seed.saveScenarios(defaults);
    this.actions.set([]);
    this.storage.remove(ACTIONS_KEY);
  }
}

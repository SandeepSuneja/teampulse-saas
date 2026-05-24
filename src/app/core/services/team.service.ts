import { Injectable, computed, signal } from '@angular/core';
import { TeamMember, TeamMetrics } from '../models/team.model';
import { UserRole } from '../models/user.model';
import { SeedService } from './seed.service';
import { TaskService } from './task.service';
import { AuthService } from './auth.service';

export interface AddTeamMemberInput {
  name: string;
  email: string;
  password: string;
  department: string;
  jobTitle: string;
  accessRole: UserRole;
}

@Injectable({ providedIn: 'root' })
export class TeamService {
  private membersSignal = signal<TeamMember[]>([]);

  members = computed(() => this.membersSignal());

  metrics = computed((): TeamMetrics => {
    const members = this.members();
    const stats = this.taskService.taskStats();
    const count = members.length || 1;
    return {
      totalMembers: members.length,
      avgPerformance: members.length
        ? Math.round(members.reduce((s, m) => s + m.performanceScore, 0) / count)
        : 0,
      completionRate: stats.completionRate,
      velocity: members.length
        ? Math.round(members.reduce((s, m) => s + m.tasksCompleted, 0) / 4)
        : 0,
      blockedTasks: stats.blocked,
      overdueTasks: stats.overdue,
      sprintProgress: Math.round((stats.done / Math.max(stats.total, 1)) * 100)
    };
  });

  constructor(
    private seed: SeedService,
    private taskService: TaskService,
    private auth: AuthService
  ) {
    this.membersSignal.set(this.seed.getTeamMembers());
  }

  getMemberById(id: string): TeamMember | undefined {
    return this.members().find((m) => m.id === id || m.userId === id);
  }

  getPerformanceHistory() {
    return this.seed.getPerformanceHistory();
  }

  getTopPerformers(limit = 3): TeamMember[] {
    return [...this.members()].sort((a, b) => b.performanceScore - a.performanceScore).slice(0, limit);
  }

  getMembersNeedingSupport(): TeamMember[] {
    return this.members().filter((m) => m.performanceScore < 75 || m.utilizationRate > 90);
  }

  addMember(input: AddTeamMemberInput): { success: boolean; error?: string } {
    if (!this.auth.isAdmin()) {
      return { success: false, error: 'Only admins can add team members' };
    }

    const userResult = this.auth.addUserByAdmin({
      name: input.name,
      email: input.email,
      password: input.password,
      department: input.department,
      role: input.accessRole
    });

    if (!userResult.success || !userResult.user) {
      return { success: false, error: userResult.error ?? 'Failed to create user' };
    }

    const user = userResult.user;
    const member: TeamMember = {
      id: `tm-${Date.now()}`,
      userId: user.id,
      name: user.name,
      role: input.jobTitle,
      department: user.department,
      avatar: user.avatar,
      performanceScore: 70,
      tasksCompleted: 0,
      tasksInProgress: 0,
      avgCompletionDays: 3,
      utilizationRate: 0,
      qualityScore: 75,
      collaborationScore: 75,
      status: 'active'
    };

    const updated = [...this.members(), member];
    this.persistMembers(updated);
    return { success: true };
  }

  removeMember(memberId: string): { success: boolean; error?: string } {
    if (!this.auth.isAdmin()) {
      return { success: false, error: 'Only admins can remove team members' };
    }

    const member = this.getMemberById(memberId);
    if (!member) {
      return { success: false, error: 'Team member not found' };
    }

    const userResult = this.auth.removeUserByAdmin(member.userId);
    if (!userResult.success) {
      return userResult;
    }

    const updated = this.members().filter((m) => m.id !== member.id);
    this.persistMembers(updated);
    return { success: true };
  }

  canRemoveMember(member: TeamMember): boolean {
    if (!this.auth.isAdmin()) return false;
    const user = this.auth.getUserById(member.userId);
    if (!user) return true;
    if (user.role === 'admin') return false;
    if (this.auth.currentUser()?.id === member.userId) return false;
    return true;
  }

  private persistMembers(members: TeamMember[]): void {
    this.membersSignal.set(members);
    this.seed.saveTeamMembers(members);
  }
}

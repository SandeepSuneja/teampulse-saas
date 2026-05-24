import { Injectable } from '@angular/core';
import { User } from '../models/user.model';
import { TeamMember, PerformanceSnapshot } from '../models/team.model';
import { Task, TaskLog, Project } from '../models/task.model';
import { PerformanceScenario } from '../models/scenario.model';
import { StorageService } from './storage.service';

const USERS_KEY = 'teampulse_users';
const TASKS_KEY = 'teampulse_tasks';
const LOGS_KEY = 'teampulse_logs';
const SCENARIOS_KEY = 'teampulse_scenarios';
const ACTIONS_KEY = 'teampulse_actions';
const MEMBERS_KEY = 'teampulse_members';

@Injectable({ providedIn: 'root' })
export class SeedService {
  constructor(private storage: StorageService) {}

  getUsers(): User[] {
    const stored = this.storage.get<User[]>(USERS_KEY);
    if (stored?.length) return stored;
    const users = this.defaultUsers();
    this.storage.set(USERS_KEY, users);
    return users;
  }

  saveUsers(users: User[]): void {
    this.storage.set(USERS_KEY, users);
  }

  getTasks(): Task[] {
    const stored = this.storage.get<Task[]>(TASKS_KEY);
    if (stored?.length) return stored;
    const tasks = this.defaultTasks();
    this.storage.set(TASKS_KEY, tasks);
    return tasks;
  }

  saveTasks(tasks: Task[]): void {
    this.storage.set(TASKS_KEY, tasks);
  }

  getLogs(): TaskLog[] {
    const stored = this.storage.get<TaskLog[]>(LOGS_KEY);
    if (stored?.length) return stored;
    const logs = this.defaultLogs();
    this.storage.set(LOGS_KEY, logs);
    return logs;
  }

  saveLogs(logs: TaskLog[]): void {
    this.storage.set(LOGS_KEY, logs);
  }

  getScenarios(): PerformanceScenario[] {
    const stored = this.storage.get<PerformanceScenario[]>(SCENARIOS_KEY);
    if (stored?.length) return stored;
    const scenarios = this.defaultScenarios();
    this.storage.set(SCENARIOS_KEY, scenarios);
    return scenarios;
  }

  saveScenarios(scenarios: PerformanceScenario[]): void {
    this.storage.set(SCENARIOS_KEY, scenarios);
  }

  getProjects(): Project[] {
    return [
      { id: 'proj-1', name: 'Platform Redesign', color: '#6366f1', description: 'Core platform UI overhaul' },
      { id: 'proj-2', name: 'Mobile App', color: '#10b981', description: 'iOS and Android client' },
      { id: 'proj-3', name: 'API Gateway', color: '#f59e0b', description: 'Microservices API layer' },
      { id: 'proj-4', name: 'Analytics Engine', color: '#ec4899', description: 'Real-time analytics pipeline' }
    ];
  }

  getTeamMembers(): TeamMember[] {
    const stored = this.storage.get<TeamMember[]>(MEMBERS_KEY);
    if (stored?.length) return stored;
    const members = this.defaultTeamMembers();
    this.storage.set(MEMBERS_KEY, members);
    return members;
  }

  saveTeamMembers(members: TeamMember[]): void {
    this.storage.set(MEMBERS_KEY, members);
  }

  private defaultTeamMembers(): TeamMember[] {
    return [
      { id: 'tm-1', userId: 'user-1', name: 'Alex Rivera', role: 'Tech Lead', department: 'Engineering', avatar: 'AR', performanceScore: 92, tasksCompleted: 34, tasksInProgress: 3, avgCompletionDays: 2.1, utilizationRate: 88, qualityScore: 94, collaborationScore: 90, status: 'active' },
      { id: 'tm-2', userId: 'user-2', name: 'Jordan Kim', role: 'Product Manager', department: 'Product', avatar: 'JK', performanceScore: 87, tasksCompleted: 28, tasksInProgress: 5, avgCompletionDays: 2.8, utilizationRate: 82, qualityScore: 89, collaborationScore: 95, status: 'active' },
      { id: 'tm-3', userId: 'user-3', name: 'Sam Patel', role: 'Senior Developer', department: 'Engineering', avatar: 'SP', performanceScore: 78, tasksCompleted: 22, tasksInProgress: 4, avgCompletionDays: 3.5, utilizationRate: 95, qualityScore: 85, collaborationScore: 80, status: 'active' },
      { id: 'tm-4', userId: 'user-4', name: 'Taylor Morgan', role: 'UX Designer', department: 'Design', avatar: 'TM', performanceScore: 85, tasksCompleted: 19, tasksInProgress: 2, avgCompletionDays: 2.4, utilizationRate: 75, qualityScore: 92, collaborationScore: 88, status: 'away' },
      { id: 'tm-5', userId: 'user-5', name: 'Casey Lee', role: 'QA Engineer', department: 'Quality', avatar: 'CL', performanceScore: 81, tasksCompleted: 26, tasksInProgress: 3, avgCompletionDays: 2.9, utilizationRate: 78, qualityScore: 96, collaborationScore: 84, status: 'active' },
      { id: 'tm-6', userId: 'user-6', name: 'Riley Chen', role: 'Junior Developer', department: 'Engineering', avatar: 'RC', performanceScore: 65, tasksCompleted: 12, tasksInProgress: 6, avgCompletionDays: 5.2, utilizationRate: 70, qualityScore: 72, collaborationScore: 78, status: 'active' }
    ];
  }

  getPerformanceHistory(): PerformanceSnapshot[] {
    const days = 30;
    const data: PerformanceSnapshot[] = [];
    for (let i = days; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      data.push({
        date: d.toISOString().split('T')[0],
        velocity: 18 + Math.sin(i / 3) * 4 + Math.random() * 3,
        completionRate: 72 + Math.cos(i / 5) * 8 + Math.random() * 5,
        qualityScore: 85 + Math.sin(i / 4) * 3 + Math.random() * 2,
        utilization: 78 + Math.cos(i / 6) * 6 + Math.random() * 4
      });
    }
    return data;
  }

  private defaultUsers(): User[] {
    return [
      { id: 'user-1', email: 'admin@teampulse.com', password: 'admin123', name: 'Alex Rivera', role: 'admin', avatar: 'AR', department: 'Engineering', joinedAt: '2024-01-15T00:00:00Z' },
      { id: 'user-2', email: 'manager@teampulse.com', password: 'manager123', name: 'Jordan Kim', role: 'manager', avatar: 'JK', department: 'Product', joinedAt: '2024-02-01T00:00:00Z' },
      { id: 'user-3', email: 'member@teampulse.com', password: 'member123', name: 'Sam Patel', role: 'member', avatar: 'SP', department: 'Engineering', joinedAt: '2024-03-10T00:00:00Z' },
      { id: 'user-4', email: 'taylor@teampulse.com', password: 'demo123', name: 'Taylor Morgan', role: 'member', avatar: 'TM', department: 'Design', joinedAt: '2024-04-05T00:00:00Z' },
      { id: 'user-5', email: 'casey@teampulse.com', password: 'demo123', name: 'Casey Lee', role: 'member', avatar: 'CL', department: 'Quality', joinedAt: '2024-05-20T00:00:00Z' },
      { id: 'user-6', email: 'riley@teampulse.com', password: 'demo123', name: 'Riley Chen', role: 'member', avatar: 'RC', department: 'Engineering', joinedAt: '2024-08-01T00:00:00Z' }
    ];
  }

  private defaultTasks(): Task[] {
    const now = new Date();
    const daysAgo = (n: number) => {
      const d = new Date(now);
      d.setDate(d.getDate() - n);
      return d.toISOString();
    };
    const daysFromNow = (n: number) => {
      const d = new Date(now);
      d.setDate(d.getDate() + n);
      return d.toISOString();
    };
    return [
      { id: 'task-1', title: 'Implement auth module', description: 'JWT-based authentication with refresh tokens', assigneeId: 'user-1', status: 'done', priority: 'high', estimatedHours: 16, loggedHours: 14, dueDate: daysAgo(5), createdAt: daysAgo(12), completedAt: daysAgo(6), tags: ['backend', 'security'], projectId: 'proj-1' },
      { id: 'task-2', title: 'Design dashboard wireframes', description: 'Create wireframes for main dashboard views', assigneeId: 'user-4', status: 'done', priority: 'medium', estimatedHours: 8, loggedHours: 10, dueDate: daysAgo(3), createdAt: daysAgo(10), completedAt: daysAgo(2), tags: ['design', 'ux'], projectId: 'proj-1' },
      { id: 'task-3', title: 'API rate limiting', description: 'Add rate limiting middleware to API gateway', assigneeId: 'user-3', status: 'in-progress', priority: 'high', estimatedHours: 12, loggedHours: 6, dueDate: daysFromNow(3), createdAt: daysAgo(7), tags: ['backend', 'api'], projectId: 'proj-3' },
      { id: 'task-4', title: 'Mobile push notifications', description: 'Integrate FCM for push notifications', assigneeId: 'user-3', status: 'blocked', priority: 'critical', estimatedHours: 20, loggedHours: 4, dueDate: daysFromNow(1), createdAt: daysAgo(14), tags: ['mobile', 'backend'], projectId: 'proj-2' },
      { id: 'task-5', title: 'Sprint retrospective prep', description: 'Prepare metrics and notes for sprint retro', assigneeId: 'user-2', status: 'todo', priority: 'medium', estimatedHours: 4, loggedHours: 0, dueDate: daysFromNow(5), createdAt: daysAgo(2), tags: ['planning'], projectId: 'proj-1' },
      { id: 'task-6', title: 'Unit test coverage boost', description: 'Increase coverage from 65% to 80%', assigneeId: 'user-5', status: 'in-progress', priority: 'medium', estimatedHours: 24, loggedHours: 12, dueDate: daysFromNow(7), createdAt: daysAgo(8), tags: ['testing', 'quality'], projectId: 'proj-1' },
      { id: 'task-7', title: 'Onboarding documentation', description: 'Write developer onboarding guide', assigneeId: 'user-6', status: 'in-progress', priority: 'low', estimatedHours: 8, loggedHours: 3, dueDate: daysFromNow(10), createdAt: daysAgo(5), tags: ['docs'], projectId: 'proj-1' },
      { id: 'task-8', title: 'Analytics pipeline setup', description: 'Configure Kafka consumers for event stream', assigneeId: 'user-1', status: 'review', priority: 'high', estimatedHours: 16, loggedHours: 15, dueDate: daysFromNow(2), createdAt: daysAgo(9), tags: ['data', 'infra'], projectId: 'proj-4' },
      { id: 'task-9', title: 'Bug: Login redirect loop', description: 'Fix infinite redirect on expired session', assigneeId: 'user-3', status: 'todo', priority: 'critical', estimatedHours: 4, loggedHours: 0, dueDate: daysFromNow(0), createdAt: daysAgo(1), tags: ['bug', 'urgent'], projectId: 'proj-1' },
      { id: 'task-10', title: 'Performance audit', description: 'Run Lighthouse and fix critical issues', assigneeId: 'user-6', status: 'todo', priority: 'high', estimatedHours: 12, loggedHours: 0, dueDate: daysAgo(2), createdAt: daysAgo(6), tags: ['performance'], projectId: 'proj-2' },
      { id: 'task-11', title: 'Component library update', description: 'Migrate to new design tokens', assigneeId: 'user-4', status: 'in-progress', priority: 'medium', estimatedHours: 16, loggedHours: 8, dueDate: daysFromNow(4), createdAt: daysAgo(4), tags: ['design', 'frontend'], projectId: 'proj-1' },
      { id: 'task-12', title: 'E2E test suite', description: 'Add Playwright tests for critical flows', assigneeId: 'user-5', status: 'done', priority: 'medium', estimatedHours: 20, loggedHours: 18, dueDate: daysAgo(1), createdAt: daysAgo(15), completedAt: daysAgo(1), tags: ['testing'], projectId: 'proj-2' }
    ];
  }

  private defaultLogs(): TaskLog[] {
    const now = new Date();
    return [
      { id: 'log-1', taskId: 'task-3', userId: 'user-3', hours: 3, note: 'Implemented token bucket algorithm', loggedAt: new Date(now.getTime() - 86400000).toISOString() },
      { id: 'log-2', taskId: 'task-6', userId: 'user-5', hours: 4, note: 'Added tests for auth service', loggedAt: new Date(now.getTime() - 172800000).toISOString() },
      { id: 'log-3', taskId: 'task-8', userId: 'user-1', hours: 5, note: 'Set up Kafka cluster locally', loggedAt: new Date(now.getTime() - 259200000).toISOString() },
      { id: 'log-4', taskId: 'task-11', userId: 'user-4', hours: 4, note: 'Updated button and input components', loggedAt: new Date(now.getTime() - 86400000).toISOString() },
      { id: 'log-5', taskId: 'task-7', userId: 'user-6', hours: 2, note: 'Drafted setup section', loggedAt: new Date(now.getTime() - 43200000).toISOString() }
    ];
  }

  private defaultScenarios(): PerformanceScenario[] {
    return [
      {
        id: 'sc-1', title: 'Declining Team Velocity', description: 'Sprint velocity has dropped 23% over the last 3 sprints, indicating potential process bottlenecks or scope issues.',
        severity: 'high', status: 'active', detectedAt: new Date().toISOString(), metric: 'Velocity', currentValue: 18, threshold: 24, trend: 'down',
        affectedMembers: ['user-3', 'user-6'], appliedSolutionIds: [],
        solutions: [
          { id: 'sol-1-1', title: 'Reduce WIP Limits', description: 'Limit work-in-progress to improve flow and focus', steps: ['Set max 2 tasks per developer', 'Move excess tasks back to backlog', 'Review in daily standup'], impact: '+15% velocity within 2 sprints', effort: 'low', category: 'process' },
          { id: 'sol-1-2', title: 'Break Down Large Tasks', description: 'Split tasks over 8 hours into smaller deliverables', steps: ['Audit tasks > 8h estimated', 'Create subtasks with clear acceptance criteria', 'Assign subtasks across sprint'], impact: '+20% completion rate', effort: 'medium', category: 'planning' },
          { id: 'sol-1-3', title: 'Pair Programming Sessions', description: 'Pair junior and senior devs on complex tasks', steps: ['Schedule 2h pairing blocks daily', 'Rotate pairs weekly', 'Track knowledge transfer'], impact: '+10% quality, faster onboarding', effort: 'medium', category: 'people' }
        ]
      },
      {
        id: 'sc-2', title: 'Missed Deadlines Spike', description: '4 tasks are overdue with 2 more due today. Deadline miss rate increased to 18%.',
        severity: 'critical', status: 'active', detectedAt: new Date().toISOString(), metric: 'Overdue Rate', currentValue: 18, threshold: 10, trend: 'up',
        affectedMembers: ['user-3', 'user-6'], appliedSolutionIds: [],
        solutions: [
          { id: 'sol-2-1', title: 'Deadline Re-negotiation', description: 'Review and reset unrealistic deadlines with stakeholders', steps: ['List all overdue tasks', 'Assess actual remaining effort', 'Communicate new dates to stakeholders'], impact: 'Restore trust, realistic planning', effort: 'low', category: 'planning' },
          { id: 'sol-2-2', title: 'Daily Blocker Review', description: 'Dedicated 15-min blocker resolution in standups', steps: ['Each member reports blockers', 'Assign owner to unblock', 'Escalate if unresolved in 24h'], impact: '-40% blocked time', effort: 'low', category: 'process' },
          { id: 'sol-2-3', title: 'Reassign Critical Tasks', description: 'Move critical overdue tasks to available senior members', steps: ['Identify critical path items', 'Check team capacity', 'Reassign with knowledge transfer'], impact: 'Immediate progress on critical items', effort: 'medium', category: 'people' }
        ]
      },
      {
        id: 'sc-3', title: 'Burnout Risk Detected', description: 'Sam Patel is at 95% utilization for 3 consecutive weeks. Burnout risk score: 82/100.',
        severity: 'high', status: 'active', detectedAt: new Date().toISOString(), metric: 'Utilization', currentValue: 95, threshold: 85, trend: 'up',
        affectedMembers: ['user-3'], appliedSolutionIds: [],
        solutions: [
          { id: 'sol-3-1', title: 'Redistribute Workload', description: 'Move 2 tasks to team members with lower utilization', steps: ['Review Sam\'s task list', 'Identify tasks Riley can take', 'Schedule handoff meeting'], impact: 'Utilization drops to 78%', effort: 'low', category: 'people' },
          { id: 'sol-3-2', title: 'Mandatory Time Off', description: 'Schedule 2 days off to prevent burnout', steps: ['Block calendar for Friday + Monday', 'Reassign urgent items', 'Document handoff notes'], impact: 'Prevent attrition, restore energy', effort: 'low', category: 'people' },
          { id: 'sol-3-3', title: 'Automate Repetitive Tasks', description: 'Identify and automate manual processes', steps: ['Audit time logs for repetitive work', 'Build scripts for top 3 items', 'Document automation runbook'], impact: '-5h/week saved', effort: 'high', category: 'tools' }
        ]
      },
      {
        id: 'sc-4', title: 'Low Task Completion Rate', description: 'Team completion rate dropped to 68%, below the 80% target. Many tasks stuck in review.',
        severity: 'medium', status: 'monitoring', detectedAt: new Date().toISOString(), metric: 'Completion Rate', currentValue: 68, threshold: 80, trend: 'down',
        affectedMembers: ['user-5', 'user-1'], appliedSolutionIds: [],
        solutions: [
          { id: 'sol-4-1', title: 'Review SLA Policy', description: 'Set 24h max for code/design reviews', steps: ['Define review SLA', 'Add review reminders', 'Track review turnaround'], impact: '+12% completion rate', effort: 'low', category: 'process' },
          { id: 'sol-4-2', title: 'Review Pairing', description: 'Pair reviewer with author for faster feedback', steps: ['Schedule review sessions', 'Use screen sharing', 'Resolve feedback live'], impact: '50% faster reviews', effort: 'medium', category: 'process' }
        ]
      },
      {
        id: 'sc-5', title: 'Uneven Workload Distribution', description: 'Workload variance is 35% — some members at 95% utilization while others at 70%.',
        severity: 'medium', status: 'active', detectedAt: new Date().toISOString(), metric: 'Workload Variance', currentValue: 35, threshold: 20, trend: 'stable',
        affectedMembers: ['user-3', 'user-6', 'user-4'], appliedSolutionIds: [],
        solutions: [
          { id: 'sol-5-1', title: 'Capacity-Based Assignment', description: 'Assign new tasks based on current utilization', steps: ['Display utilization in assignment UI', 'Cap new assignments at 85%', 'Weekly capacity review'], impact: 'Balanced team within 2 weeks', effort: 'low', category: 'planning' },
          { id: 'sol-5-2', title: 'Cross-Training Program', description: 'Train team members on multiple project areas', steps: ['Identify skill gaps', 'Create rotation schedule', 'Pair on unfamiliar tasks'], impact: 'Flexible resource allocation', effort: 'high', category: 'people' }
        ]
      },
      {
        id: 'sc-6', title: 'Blocked Tasks Accumulating', description: '2 tasks blocked for 5+ days. Blocked task ratio at 17%.',
        severity: 'high', status: 'active', detectedAt: new Date().toISOString(), metric: 'Blocked Ratio', currentValue: 17, threshold: 10, trend: 'up',
        affectedMembers: ['user-3'], appliedSolutionIds: [],
        solutions: [
          { id: 'sol-6-1', title: 'Blocker Escalation Matrix', description: 'Define escalation paths for different blocker types', steps: ['Categorize blockers (tech, external, dependency)', 'Assign escalation owners', 'Set 48h escalation timer'], impact: '-60% blocked duration', effort: 'low', category: 'process' },
          { id: 'sol-6-2', title: 'Dependency Mapping', description: 'Visualize and resolve task dependencies', steps: ['Create dependency graph', 'Identify critical path', 'Resolve external dependencies first'], impact: 'Clear unblock path', effort: 'medium', category: 'planning' }
        ]
      },
      {
        id: 'sc-7', title: 'Quality Score Declining', description: 'Bug reopen rate increased to 12%. Quality score dropped from 90 to 85.',
        severity: 'medium', status: 'monitoring', detectedAt: new Date().toISOString(), metric: 'Quality Score', currentValue: 85, threshold: 90, trend: 'down',
        affectedMembers: ['user-6', 'user-3'], appliedSolutionIds: [],
        solutions: [
          { id: 'sol-7-1', title: 'Definition of Done Audit', description: 'Ensure DoD includes testing and review requirements', steps: ['Review current DoD checklist', 'Add mandatory test coverage', 'Enforce in PR template'], impact: '+8 quality score', effort: 'low', category: 'process' },
          { id: 'sol-7-2', title: 'Bug Bash Session', description: 'Dedicated session to find and fix existing bugs', steps: ['Schedule 2h bug bash', 'Prioritize by severity', 'Assign fixes immediately'], impact: 'Reduce reopen rate by 50%', effort: 'medium', category: 'people' }
        ]
      },
      {
        id: 'sc-8', title: 'New Member Onboarding Lag', description: 'Riley Chen\'s avg completion time is 5.2 days vs team avg of 2.8 days. Performance score: 65.',
        severity: 'medium', status: 'active', detectedAt: new Date().toISOString(), metric: 'Onboarding Progress', currentValue: 65, threshold: 75, trend: 'stable',
        affectedMembers: ['user-6'], appliedSolutionIds: [],
        solutions: [
          { id: 'sol-8-1', title: 'Assign Mentor', description: 'Pair Riley with Alex for daily guidance', steps: ['Schedule daily 30min check-ins', 'Review PRs together', 'Gradually increase task complexity'], impact: 'Performance +15 points in 4 weeks', effort: 'medium', category: 'people' },
          { id: 'sol-8-2', title: 'Starter Task Track', description: 'Create curated onboarding task sequence', steps: ['Define 5 starter tasks', 'Include docs and examples', 'Celebrate milestones'], impact: 'Faster ramp-up', effort: 'low', category: 'planning' }
        ]
      },
      {
        id: 'sc-9', title: 'Sprint Scope Creep', description: 'Sprint scope increased 30% mid-sprint. 4 unplanned tasks added.',
        severity: 'high', status: 'active', detectedAt: new Date().toISOString(), metric: 'Scope Change', currentValue: 30, threshold: 15, trend: 'up',
        affectedMembers: ['user-2', 'user-3'], appliedSolutionIds: [],
        solutions: [
          { id: 'sol-9-1', title: 'Change Control Process', description: 'Require approval for mid-sprint additions', steps: ['Define change request form', 'Require PM + Tech Lead approval', 'Swap equal effort from sprint'], impact: 'Controlled scope changes', effort: 'low', category: 'process' },
          { id: 'sol-9-2', title: 'Buffer Capacity', description: 'Reserve 15% sprint capacity for unplanned work', steps: ['Reduce planned points by 15%', 'Track unplanned vs buffer', 'Review in retro'], impact: 'Absorb surprises without delay', effort: 'low', category: 'planning' }
        ]
      },
      {
        id: 'sc-10', title: 'Communication Gaps', description: 'Collaboration score dropped 8% this month. 3 tasks had miscommunication-related delays.',
        severity: 'low', status: 'monitoring', detectedAt: new Date().toISOString(), metric: 'Collaboration Score', currentValue: 82, threshold: 88, trend: 'down',
        affectedMembers: ['user-3', 'user-4', 'user-6'], appliedSolutionIds: [],
        solutions: [
          { id: 'sol-10-1', title: 'Async Status Updates', description: 'Structured daily async updates in team channel', steps: ['Use status template (done, doing, blockers)', 'Post by 10am daily', 'React to blockers within 2h'], impact: '+6 collaboration score', effort: 'low', category: 'process' },
          { id: 'sol-10-2', title: 'Weekly Sync Meetings', description: 'Cross-functional sync for alignment', steps: ['Schedule 30min weekly sync', 'Review upcoming dependencies', 'Share context on decisions'], impact: 'Fewer miscommunication delays', effort: 'low', category: 'people' }
        ]
      }
    ];
  }
}

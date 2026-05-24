import { Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BaseChartDirective } from 'ng2-charts';
import { TeamService } from '../../core/services/team.service';
import { AuthService } from '../../core/services/auth.service';
import { TeamMember } from '../../core/models/team.model';
import { UserRole } from '../../core/models/user.model';

@Component({
  selector: 'app-team',
  standalone: true,
  imports: [BaseChartDirective, FormsModule],
  template: `
    <div class="page">
      <header class="page-header">
        <div>
          <h1>Team Performance</h1>
          <p>Monitor individual and team metrics</p>
        </div>
        @if (auth.isAdmin()) {
          <button class="btn-primary" (click)="openAddForm()">+ Add Member</button>
        }
      </header>

      @if (auth.isAdmin()) {
        <div class="admin-banner">
          Admin mode — you can add or remove team members
        </div>
      }

      @if (message()) {
        <div class="toast" [class.error]="messageType() === 'error'">{{ message() }}</div>
      }

      @if (showAddForm()) {
        <div class="form-panel">
          <h3>Add Team Member</h3>
          <form (ngSubmit)="submitAddMember()" class="member-form">
            <div class="form-row">
              <div class="field">
                <label>Full Name</label>
                <input [(ngModel)]="addForm.name" name="name" required />
              </div>
              <div class="field">
                <label>Email</label>
                <input type="email" [(ngModel)]="addForm.email" name="email" required />
              </div>
            </div>
            <div class="form-row">
              <div class="field">
                <label>Password</label>
                <input type="password" [(ngModel)]="addForm.password" name="password" minlength="6" required />
              </div>
              <div class="field">
                <label>Job Title</label>
                <input [(ngModel)]="addForm.jobTitle" name="jobTitle" placeholder="e.g. Developer" required />
              </div>
            </div>
            <div class="form-row">
              <div class="field">
                <label>Department</label>
                <select [(ngModel)]="addForm.department" name="department">
                  <option value="Engineering">Engineering</option>
                  <option value="Product">Product</option>
                  <option value="Design">Design</option>
                  <option value="Quality">Quality</option>
                  <option value="Operations">Operations</option>
                </select>
              </div>
              <div class="field">
                <label>Access Role</label>
                <select [(ngModel)]="addForm.accessRole" name="accessRole">
                  <option value="member">Member</option>
                  <option value="manager">Manager</option>
                </select>
              </div>
            </div>
            <div class="form-actions">
              <button type="button" class="btn-secondary" (click)="closeAddForm()">Cancel</button>
              <button type="submit" class="btn-primary">Add Member</button>
            </div>
          </form>
        </div>
      }

      <div class="metrics-bar">
        <div class="metric"><span class="val">{{ team.metrics().totalMembers }}</span><span class="lbl">Members</span></div>
        <div class="metric"><span class="val">{{ team.metrics().avgPerformance }}</span><span class="lbl">Avg Score</span></div>
        <div class="metric"><span class="val">{{ team.metrics().completionRate }}%</span><span class="lbl">Completion</span></div>
        <div class="metric"><span class="val">{{ team.metrics().velocity }}</span><span class="lbl">Velocity</span></div>
      </div>

      <div class="member-grid">
        @for (member of team.members(); track member.id) {
          <div class="member-card">
            <div class="member-header">
              <div class="avatar">{{ member.avatar }}</div>
              <div>
                <h3>{{ member.name }}</h3>
                <span>{{ member.role }} · {{ member.department }}</span>
              </div>
              <span class="status-dot" [class]="member.status"></span>
              @if (auth.isAdmin() && team.canRemoveMember(member)) {
                <button
                  type="button"
                  class="btn-remove"
                  title="Remove member"
                  (click)="removeMember(member)">
                  ✕
                </button>
              }
            </div>
            <div class="score-ring">
              <span class="score">{{ member.performanceScore }}</span>
              <span class="score-label">Performance</span>
            </div>
            <div class="stats">
              <div><strong>{{ member.tasksCompleted }}</strong> completed</div>
              <div><strong>{{ member.tasksInProgress }}</strong> in progress</div>
              <div><strong>{{ member.avgCompletionDays }}d</strong> avg time</div>
              <div><strong>{{ member.utilizationRate }}%</strong> utilization</div>
            </div>
            <div class="mini-bars">
              <div class="bar-row"><span>Quality</span><div class="bar"><div [style.width.%]="member.qualityScore"></div></div><span>{{ member.qualityScore }}</span></div>
              <div class="bar-row"><span>Collaboration</span><div class="bar"><div [style.width.%]="member.collaborationScore"></div></div><span>{{ member.collaborationScore }}</span></div>
            </div>
          </div>
        } @empty {
          <p class="empty-state">No team members yet. Add your first member above.</p>
        }
      </div>

      @if (team.members().length) {
        <div class="chart-section">
          <h3>Team Comparison</h3>
          <div class="chart-wrap">
            <canvas baseChart type="bar" [data]="comparisonData()" [options]="barOptions"></canvas>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1rem; flex-wrap: wrap; gap: 1rem; }
    .page-header h1 { margin: 0; font-size: 1.75rem; }
    .page-header p { margin: 0.25rem 0 0; color: var(--text-muted); }
    .btn-primary { padding: 0.625rem 1.25rem; background: var(--primary); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; font-size: 0.875rem; }
    .btn-primary:hover { background: var(--primary-dark); }
    .btn-secondary { padding: 0.625rem 1.25rem; background: var(--surface); border: 1px solid var(--border); border-radius: 8px; cursor: pointer; font-size: 0.875rem; }
    .admin-banner { background: var(--primary-light); color: var(--primary); padding: 0.625rem 1rem; border-radius: 8px; font-size: 0.8125rem; font-weight: 500; margin-bottom: 1rem; }
    .toast { padding: 0.75rem 1rem; border-radius: 8px; margin-bottom: 1rem; font-size: 0.875rem; background: #dcfce7; color: #166534; }
    .toast.error { background: #fee2e2; color: #991b1b; }
    .form-panel { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem; }
    .form-panel h3 { margin: 0 0 1rem; font-size: 1rem; }
    .member-form { display: flex; flex-direction: column; gap: 1rem; }
    .form-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; }
    .field { display: flex; flex-direction: column; gap: 0.375rem; }
    .field label { font-size: 0.8125rem; font-weight: 500; }
    .field input, .field select { padding: 0.5rem; border: 1px solid var(--border); border-radius: 8px; font-size: 0.875rem; background: var(--bg); }
    .form-actions { display: flex; gap: 0.75rem; justify-content: flex-end; }
    .metrics-bar { display: flex; gap: 1rem; margin: 1.5rem 0; flex-wrap: wrap; }
    .metric { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1rem 1.5rem; text-align: center; min-width: 120px; }
    .metric .val { display: block; font-size: 1.5rem; font-weight: 700; color: var(--primary); }
    .metric .lbl { font-size: 0.75rem; color: var(--text-muted); }
    .member-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1.5rem; margin-bottom: 2rem; }
    .member-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.25rem; }
    .member-header { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 1rem; position: relative; }
    .avatar { width: 44px; height: 44px; border-radius: 50%; background: var(--primary); color: white; display: flex; align-items: center; justify-content: center; font-weight: 600; flex-shrink: 0; }
    .member-header h3 { margin: 0; font-size: 1rem; }
    .member-header > div:nth-child(2) { flex: 1; min-width: 0; }
    .member-header span { font-size: 0.75rem; color: var(--text-muted); }
    .status-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
    .status-dot.active { background: #10b981; }
    .status-dot.away { background: #f59e0b; }
    .btn-remove {
      width: 28px; height: 28px; border: 1px solid var(--border); border-radius: 50%;
      background: var(--surface); color: var(--text-muted); cursor: pointer; font-size: 0.75rem;
      display: flex; align-items: center; justify-content: center; flex-shrink: 0;
      transition: all 0.15s;
    }
    .btn-remove:hover { background: #fee2e2; color: #991b1b; border-color: #fecaca; }
    .score-ring { text-align: center; padding: 1rem; background: var(--bg); border-radius: 8px; margin-bottom: 1rem; }
    .score { font-size: 2rem; font-weight: 700; color: var(--primary); }
    .score-label { display: block; font-size: 0.75rem; color: var(--text-muted); }
    .stats { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; font-size: 0.8125rem; margin-bottom: 1rem; }
    .mini-bars { display: flex; flex-direction: column; gap: 0.5rem; }
    .bar-row { display: flex; align-items: center; gap: 0.5rem; font-size: 0.75rem; }
    .bar-row span:first-child { width: 80px; }
    .bar { flex: 1; height: 6px; background: var(--border); border-radius: 3px; overflow: hidden; }
    .bar div { height: 100%; background: var(--primary); border-radius: 3px; }
    .chart-section { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.25rem; }
    .chart-section h3 { margin: 0 0 1rem; }
    .chart-wrap { height: 300px; }
    .empty-state { grid-column: 1 / -1; text-align: center; color: var(--text-muted); padding: 2rem; }
  `]
})
export class TeamComponent {
  showAddForm = signal(false);
  message = signal('');
  messageType = signal<'success' | 'error'>('success');

  addForm = {
    name: '',
    email: '',
    password: '',
    jobTitle: '',
    department: 'Engineering',
    accessRole: 'member' as UserRole
  };

  barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { labels: { color: '#64748b' } } },
    scales: {
      x: { ticks: { color: '#64748b' } },
      y: { beginAtZero: true, max: 100, ticks: { color: '#64748b' } }
    }
  };

  comparisonData = computed(() => {
    const members = this.team.members();
    return {
      labels: members.map((m) => m.name.split(' ')[0]),
      datasets: [
        { label: 'Performance', data: members.map((m) => m.performanceScore), backgroundColor: '#6366f1' },
        { label: 'Quality', data: members.map((m) => m.qualityScore), backgroundColor: '#10b981' },
        { label: 'Collaboration', data: members.map((m) => m.collaborationScore), backgroundColor: '#f59e0b' }
      ]
    };
  });

  constructor(
    public team: TeamService,
    public auth: AuthService
  ) {}

  openAddForm(): void {
    this.showAddForm.set(true);
    this.clearMessage();
  }

  closeAddForm(): void {
    this.showAddForm.set(false);
    this.resetAddForm();
  }

  submitAddMember(): void {
    const result = this.team.addMember({
      name: this.addForm.name.trim(),
      email: this.addForm.email.trim(),
      password: this.addForm.password,
      department: this.addForm.department,
      jobTitle: this.addForm.jobTitle.trim(),
      accessRole: this.addForm.accessRole
    });

    if (result.success) {
      this.showToast('Team member added successfully', 'success');
      this.closeAddForm();
    } else {
      this.showToast(result.error ?? 'Failed to add member', 'error');
    }
  }

  removeMember(member: TeamMember): void {
    if (!confirm(`Remove ${member.name} from the team? Their login account will also be deleted.`)) {
      return;
    }

    const result = this.team.removeMember(member.id);
    if (result.success) {
      this.showToast(`${member.name} has been removed`, 'success');
    } else {
      this.showToast(result.error ?? 'Failed to remove member', 'error');
    }
  }

  private resetAddForm(): void {
    this.addForm = {
      name: '',
      email: '',
      password: '',
      jobTitle: '',
      department: 'Engineering',
      accessRole: 'member'
    };
  }

  private showToast(text: string, type: 'success' | 'error'): void {
    this.message.set(text);
    this.messageType.set(type);
    setTimeout(() => this.message.set(''), 4000);
  }

  private clearMessage(): void {
    this.message.set('');
  }
}

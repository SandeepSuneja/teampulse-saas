import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';
import { StorageService } from '../../core/services/storage.service';
import { ScenarioService } from '../../core/services/scenario.service';
import { SeedService } from '../../core/services/seed.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [FormsModule],
  template: `
    <div class="page">
      <header class="page-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your account and application preferences</p>
        </div>
      </header>

      <div class="settings-grid">
        <section class="settings-card">
          <h3>Profile</h3>
          <div class="profile-display">
            <div class="avatar-lg">{{ auth.currentUser()?.avatar }}</div>
            <div>
              <strong>{{ auth.currentUser()?.name }}</strong>
              <p>{{ auth.currentUser()?.email }}</p>
              <span class="role-badge">{{ auth.currentUser()?.role }}</span>
            </div>
          </div>
        </section>

        <section class="settings-card">
          <h3>Organization</h3>
          <div class="field"><label>Organization Name</label><input [(ngModel)]="orgName" /></div>
          <div class="field"><label>Plan</label>
            <select [(ngModel)]="plan">
              <option value="starter">Starter</option>
              <option value="professional">Professional</option>
              <option value="enterprise">Enterprise</option>
            </select>
          </div>
          <button class="btn-primary" (click)="saveOrg()">Save</button>
          @if (saved()) { <span class="saved-msg">Saved!</span> }
        </section>

        <section class="settings-card">
          <h3>Notifications</h3>
          @for (pref of notificationPrefs; track pref.key) {
            <label class="checkbox-row">
              <input type="checkbox" [(ngModel)]="pref.enabled" />
              <span>{{ pref.label }}</span>
            </label>
          }
        </section>

        <section class="settings-card danger-zone">
          <h3>Data Management</h3>
          <p>Reset demo data to initial seed state. This clears applied scenario solutions.</p>
          <button class="btn-danger" (click)="resetData()">Reset Demo Data</button>
        </section>
      </div>
    </div>
  `,
  styles: [`
    .page-header h1 { margin: 0; font-size: 1.75rem; }
    .page-header p { margin: 0.25rem 0 0; color: var(--text-muted); }
    .settings-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(320px, 1fr)); gap: 1.5rem; }
    .settings-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.25rem; }
    .settings-card h3 { margin: 0 0 1rem; font-size: 1rem; }
    .profile-display { display: flex; gap: 1rem; align-items: center; }
    .avatar-lg { width: 64px; height: 64px; border-radius: 50%; background: var(--primary); color: white; display: flex; align-items: center; justify-content: center; font-size: 1.25rem; font-weight: 600; }
    .profile-display p { margin: 0.25rem 0; color: var(--text-muted); font-size: 0.875rem; }
    .role-badge { font-size: 0.75rem; background: var(--primary-light); color: var(--primary); padding: 0.125rem 0.5rem; border-radius: 999px; text-transform: capitalize; }
    .field { display: flex; flex-direction: column; gap: 0.375rem; margin-bottom: 1rem; }
    .field label { font-size: 0.8125rem; font-weight: 500; }
    .field input, .field select { padding: 0.5rem; border: 1px solid var(--border); border-radius: 8px; background: var(--bg); }
    .btn-primary { padding: 0.5rem 1rem; background: var(--primary); color: white; border: none; border-radius: 8px; cursor: pointer; }
    .saved-msg { margin-left: 0.75rem; color: var(--success); font-size: 0.875rem; }
    .checkbox-row { display: flex; align-items: center; gap: 0.5rem; padding: 0.5rem 0; font-size: 0.875rem; cursor: pointer; }
    .danger-zone { border-color: #fecaca; }
    .danger-zone p { font-size: 0.8125rem; color: var(--text-muted); margin-bottom: 1rem; }
    .btn-danger { padding: 0.5rem 1rem; background: #fee2e2; color: #991b1b; border: 1px solid #fecaca; border-radius: 8px; cursor: pointer; font-weight: 500; }
  `]
})
export class SettingsComponent {
  orgName = 'Acme Engineering';
  plan = 'professional';
  saved = signal(false);
  notificationPrefs = [
    { key: 'alerts', label: 'Performance alert notifications', enabled: true },
    { key: 'deadlines', label: 'Deadline reminders', enabled: true },
    { key: 'weekly', label: 'Weekly summary email', enabled: false },
    { key: 'scenarios', label: 'New scenario detections', enabled: true }
  ];

  constructor(
    public auth: AuthService,
    private storage: StorageService,
    private scenarios: ScenarioService,
    private seed: SeedService
  ) {}

  saveOrg(): void {
    this.storage.set('teampulse_org', { name: this.orgName, plan: this.plan });
    this.saved.set(true);
    setTimeout(() => this.saved.set(false), 2000);
  }

  resetData(): void {
    if (confirm('Reset all demo data? Applied solutions will be cleared.')) {
      this.scenarios.resetScenarios();
      localStorage.removeItem('teampulse_tasks');
      localStorage.removeItem('teampulse_logs');
      localStorage.removeItem('teampulse_members');
      location.reload();
    }
  }
}

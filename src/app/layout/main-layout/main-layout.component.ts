import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../core/services/auth.service';
import { ScenarioService } from '../../core/services/scenario.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  template: `
    <div class="layout">
      <aside class="sidebar">
        <div class="brand">
          <span class="brand-icon">⚡</span>
          <span class="brand-name">TeamPulse</span>
        </div>
        <nav class="nav">
          @for (item of navItems; track item.path) {
            <a [routerLink]="item.path" routerLinkActive="active" class="nav-item">
              <span class="nav-icon">{{ item.icon }}</span>
              <span>{{ item.label }}</span>
              @if (item.badge) {
                <span class="badge">{{ item.badge }}</span>
              }
            </a>
          }
        </nav>
        <div class="sidebar-footer">
          <div class="user-info">
            <div class="avatar">{{ auth.currentUser()?.avatar }}</div>
            <div>
              <div class="user-name">{{ auth.currentUser()?.name }}</div>
              <div class="user-role">{{ auth.currentUser()?.role }}</div>
            </div>
          </div>
          <button class="btn-logout" (click)="auth.logout()">Sign Out</button>
        </div>
      </aside>
      <main class="main">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    .layout { display: flex; min-height: 100vh; }
    .sidebar {
      width: 260px; background: var(--sidebar-bg); border-right: 1px solid var(--border);
      display: flex; flex-direction: column; padding: 1.5rem 1rem; position: fixed; top: 0; bottom: 0; left: 0; z-index: 100;
    }
    .brand { display: flex; align-items: center; gap: 0.75rem; padding: 0 0.5rem 1.5rem; border-bottom: 1px solid var(--border); margin-bottom: 1rem; }
    .brand-icon { font-size: 1.5rem; }
    .brand-name { font-size: 1.25rem; font-weight: 700; color: var(--primary); }
    .nav { display: flex; flex-direction: column; gap: 0.25rem; flex: 1; }
    .nav-item {
      display: flex; align-items: center; gap: 0.75rem; padding: 0.625rem 0.75rem; border-radius: 8px;
      color: var(--text-muted); text-decoration: none; font-size: 0.875rem; font-weight: 500; transition: all 0.15s;
    }
    .nav-item:hover { background: var(--surface-hover); color: var(--text-primary); }
    .nav-item.active { background: var(--primary-light); color: var(--primary); }
    .nav-icon { font-size: 1.125rem; width: 1.5rem; text-align: center; }
    .badge { margin-left: auto; background: var(--danger); color: white; font-size: 0.6875rem; padding: 0.125rem 0.5rem; border-radius: 999px; font-weight: 600; }
    .sidebar-footer { border-top: 1px solid var(--border); padding-top: 1rem; }
    .user-info { display: flex; gap: 0.75rem; align-items: center; margin-bottom: 0.75rem; padding: 0 0.5rem; }
    .avatar { width: 36px; height: 36px; border-radius: 50%; background: var(--primary); color: white; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 600; }
    .user-name { font-size: 0.875rem; font-weight: 600; color: var(--text-primary); }
    .user-role { font-size: 0.75rem; color: var(--text-muted); text-transform: capitalize; }
    .btn-logout {
      width: 100%; padding: 0.5rem; border: 1px solid var(--border); border-radius: 8px;
      background: transparent; color: var(--text-muted); cursor: pointer; font-size: 0.8125rem; transition: all 0.15s;
    }
    .btn-logout:hover { background: var(--danger-light); color: var(--danger); border-color: var(--danger); }
    .main { flex: 1; margin-left: 260px; padding: 2rem; background: var(--bg); min-height: 100vh; }
  `]
})
export class MainLayoutComponent {
  constructor(
    public auth: AuthService,
    private scenarios: ScenarioService
  ) {}

  get navItems() {
    const alertCount = this.scenarios.criticalScenarios().length;
    return [
      { path: '/dashboard', label: 'Dashboard', icon: '📊' },
      { path: '/tasks', label: 'Tasks', icon: '✅' },
      { path: '/team', label: 'Team', icon: '👥' },
      { path: '/analytics', label: 'Analytics', icon: '📈' },
      { path: '/scenarios', label: 'Scenarios', icon: '🎯', badge: alertCount || undefined },
      { path: '/reports', label: 'Reports', icon: '📋' },
      { path: '/settings', label: 'Settings', icon: '⚙️' }
    ];
  }
}

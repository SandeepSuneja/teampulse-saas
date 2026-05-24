import { Component, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-brand">
          <span class="brand-icon">⚡</span>
          <h1>TeamPulse</h1>
          <p>Team Performance Monitoring SaaS</p>
        </div>
        <form (ngSubmit)="onSubmit()" class="auth-form">
          @if (error()) {
            <div class="alert error">{{ error() }}</div>
          }
          <div class="field">
            <label for="email">Email</label>
            <input id="email" type="email" [(ngModel)]="email" name="email" placeholder="admin@teampulse.com" required />
          </div>
          <div class="field">
            <label for="password">Password</label>
            <input id="password" type="password" [(ngModel)]="password" name="password" placeholder="••••••••" required />
          </div>
          <button type="submit" class="btn-primary" [disabled]="loading()">
            {{ loading() ? 'Signing in...' : 'Sign In' }}
          </button>
        </form>
        <p class="auth-footer">
          Don't have an account? <a routerLink="/register">Create one</a>
        </p>
        <div class="demo-credentials">
          <p><strong>Demo accounts:</strong></p>
          <p>Admin: admin@teampulse.com / admin123</p>
          <p>Manager: manager@teampulse.com / manager123</p>
          <p>Member: member@teampulse.com / member123</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page { min-height: 100vh; display: flex; align-items: center; justify-content: center; background: linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #312e81 100%); padding: 2rem; }
    .auth-card { background: var(--surface); border-radius: 16px; padding: 2.5rem; width: 100%; max-width: 420px; box-shadow: var(--shadow-lg); }
    .auth-brand { text-align: center; margin-bottom: 2rem; }
    .brand-icon { font-size: 2.5rem; }
    .auth-brand h1 { margin: 0.5rem 0 0; font-size: 1.75rem; color: var(--primary); }
    .auth-brand p { margin: 0.25rem 0 0; color: var(--text-muted); font-size: 0.875rem; }
    .auth-form { display: flex; flex-direction: column; gap: 1rem; }
    .field { display: flex; flex-direction: column; gap: 0.375rem; }
    .field label { font-size: 0.8125rem; font-weight: 500; color: var(--text-primary); }
    .field input { padding: 0.625rem 0.875rem; border: 1px solid var(--border); border-radius: 8px; font-size: 0.875rem; background: var(--bg); color: var(--text-primary); }
    .field input:focus { outline: none; border-color: var(--primary); box-shadow: 0 0 0 3px var(--primary-light); }
    .btn-primary { padding: 0.75rem; background: var(--primary); color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; font-size: 0.875rem; transition: background 0.15s; }
    .btn-primary:hover:not(:disabled) { background: var(--primary-dark); }
    .btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
    .alert.error { background: var(--danger-light); color: var(--danger); padding: 0.75rem; border-radius: 8px; font-size: 0.8125rem; }
    .auth-footer { text-align: center; margin-top: 1.5rem; font-size: 0.875rem; color: var(--text-muted); }
    .auth-footer a { color: var(--primary); text-decoration: none; font-weight: 500; }
    .demo-credentials { margin-top: 1.5rem; padding: 1rem; background: var(--bg); border-radius: 8px; font-size: 0.75rem; color: var(--text-muted); }
    .demo-credentials p { margin: 0.25rem 0; }
  `]
})
export class LoginComponent {
  email = 'admin@teampulse.com';
  password = 'admin123';
  error = signal('');
  loading = signal(false);

  constructor(private auth: AuthService, private router: Router) {}

  onSubmit(): void {
    this.loading.set(true);
    this.error.set('');
    const result = this.auth.login(this.email, this.password);
    this.loading.set(false);
    if (result.success) {
      this.router.navigate(['/dashboard']);
    } else {
      this.error.set(result.error ?? 'Login failed');
    }
  }
}

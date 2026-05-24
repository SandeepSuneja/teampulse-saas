import { Component, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card">
        <div class="auth-brand">
          <span class="brand-icon">⚡</span>
          <h1>Create Account</h1>
          <p>Start monitoring your team's performance</p>
        </div>
        <form (ngSubmit)="onSubmit()" class="auth-form">
          @if (error()) {
            <div class="alert error">{{ error() }}</div>
          }
          <div class="field">
            <label for="name">Full Name</label>
            <input id="name" type="text" [(ngModel)]="name" name="name" required />
          </div>
          <div class="field">
            <label for="email">Email</label>
            <input id="email" type="email" [(ngModel)]="email" name="email" required />
          </div>
          <div class="field">
            <label for="department">Department</label>
            <select id="department" [(ngModel)]="department" name="department">
              <option value="Engineering">Engineering</option>
              <option value="Product">Product</option>
              <option value="Design">Design</option>
              <option value="Quality">Quality</option>
              <option value="Operations">Operations</option>
            </select>
          </div>
          <div class="field">
            <label for="password">Password</label>
            <input id="password" type="password" [(ngModel)]="password" name="password" minlength="6" required />
          </div>
          <button type="submit" class="btn-primary" [disabled]="loading()">Create Account</button>
        </form>
        <p class="auth-footer">
          Already have an account? <a routerLink="/login">Sign in</a>
        </p>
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
    .field label { font-size: 0.8125rem; font-weight: 500; }
    .field input, .field select { padding: 0.625rem 0.875rem; border: 1px solid var(--border); border-radius: 8px; font-size: 0.875rem; background: var(--bg); color: var(--text-primary); }
    .btn-primary { padding: 0.75rem; background: var(--primary); color: white; border: none; border-radius: 8px; font-weight: 600; cursor: pointer; }
    .alert.error { background: var(--danger-light); color: var(--danger); padding: 0.75rem; border-radius: 8px; font-size: 0.8125rem; }
    .auth-footer { text-align: center; margin-top: 1.5rem; font-size: 0.875rem; color: var(--text-muted); }
    .auth-footer a { color: var(--primary); text-decoration: none; font-weight: 500; }
  `]
})
export class RegisterComponent {
  name = '';
  email = '';
  password = '';
  department = 'Engineering';
  error = signal('');
  loading = signal(false);

  constructor(private auth: AuthService, private router: Router) {}

  onSubmit(): void {
    this.loading.set(true);
    this.error.set('');
    const result = this.auth.register(this.name, this.email, this.password, this.department);
    this.loading.set(false);
    if (result.success) {
      this.router.navigate(['/dashboard']);
    } else {
      this.error.set(result.error ?? 'Registration failed');
    }
  }
}

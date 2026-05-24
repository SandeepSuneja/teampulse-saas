import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { User, AuthSession } from '../models/user.model';
import { StorageService } from './storage.service';
import { SeedService } from './seed.service';

const SESSION_KEY = 'teampulse_session';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private session = signal<AuthSession | null>(null);
  private users = signal<User[]>([]);

  currentUser = computed(() => {
    const s = this.session();
    if (!s) return null;
    return this.users().find((u) => u.id === s.userId) ?? null;
  });

  isAuthenticated = computed(() => !!this.session());

  constructor(
    private storage: StorageService,
    private seed: SeedService,
    private router: Router
  ) {
    this.session.set(this.storage.get<AuthSession>(SESSION_KEY));
    this.users.set(this.seed.getUsers());
  }

  login(email: string, password: string): { success: boolean; error?: string } {
    const user = this.users().find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!user) {
      return { success: false, error: 'Invalid email or password' };
    }
    const session: AuthSession = {
      userId: user.id,
      token: btoa(`${user.id}:${Date.now()}`),
      expiresAt: Date.now() + 86400000 * 7
    };
    this.session.set(session);
    this.storage.set(SESSION_KEY, session);
    return { success: true };
  }

  register(name: string, email: string, password: string, department: string): { success: boolean; error?: string } {
    if (this.users().some((u) => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, error: 'Email already registered' };
    }
    const user: User = {
      id: `user-${Date.now()}`,
      email,
      password,
      name,
      role: 'member',
      avatar: name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
      department,
      joinedAt: new Date().toISOString()
    };
    const updated = [...this.users(), user];
    this.users.set(updated);
    this.seed.saveUsers(updated);
    return this.login(email, password);
  }

  logout(): void {
    this.session.set(null);
    this.storage.remove(SESSION_KEY);
    this.router.navigate(['/login']);
  }

  hasRole(...roles: string[]): boolean {
    const user = this.currentUser();
    return user ? roles.includes(user.role) : false;
  }

  isAdmin = computed(() => this.currentUser()?.role === 'admin');

  getUserById(userId: string): User | undefined {
    return this.users().find((u) => u.id === userId);
  }

  addUserByAdmin(data: {
    name: string;
    email: string;
    password: string;
    department: string;
    role: User['role'];
  }): { success: boolean; error?: string; user?: User } {
    if (!this.isAdmin()) {
      return { success: false, error: 'Only admins can add users' };
    }
    if (this.users().some((u) => u.email.toLowerCase() === data.email.toLowerCase())) {
      return { success: false, error: 'Email already registered' };
    }
    const user: User = {
      id: `user-${Date.now()}`,
      email: data.email,
      password: data.password,
      name: data.name,
      role: data.role,
      avatar: data.name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase(),
      department: data.department,
      joinedAt: new Date().toISOString()
    };
    const updated = [...this.users(), user];
    this.users.set(updated);
    this.seed.saveUsers(updated);
    return { success: true, user };
  }

  removeUserByAdmin(userId: string): { success: boolean; error?: string } {
    if (!this.isAdmin()) {
      return { success: false, error: 'Only admins can remove users' };
    }
    const current = this.currentUser();
    if (current?.id === userId) {
      return { success: false, error: 'You cannot remove your own account' };
    }
    const target = this.getUserById(userId);
    if (!target) {
      return { success: false, error: 'User not found' };
    }
    if (target.role === 'admin') {
      return { success: false, error: 'Cannot remove an admin account' };
    }
    const updated = this.users().filter((u) => u.id !== userId);
    this.users.set(updated);
    this.seed.saveUsers(updated);
    return { success: true };
  }
}

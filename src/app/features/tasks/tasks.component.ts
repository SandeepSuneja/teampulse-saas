import { Component, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../core/services/task.service';
import { AuthService } from '../../core/services/auth.service';
import { Task, TaskStatus, TaskPriority } from '../../core/models/task.model';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [FormsModule, DatePipe],
  template: `
    <div class="page">
      <header class="page-header">
        <div>
          <h1>Task Management</h1>
          <p>Log, track, and manage team tasks</p>
        </div>
        <button class="btn-primary" (click)="showForm.set(true)">+ New Task</button>
      </header>

      <div class="filters">
        <button [class.active]="filter() === 'all'" (click)="filter.set('all')">All ({{ tasks.allTasks().length }})</button>
        <button [class.active]="filter() === 'todo'" (click)="filter.set('todo')">To Do</button>
        <button [class.active]="filter() === 'in-progress'" (click)="filter.set('in-progress')">In Progress</button>
        <button [class.active]="filter() === 'blocked'" (click)="filter.set('blocked')">Blocked</button>
        <button [class.active]="filter() === 'done'" (click)="filter.set('done')">Done</button>
      </div>

      @if (showForm()) {
        <div class="form-panel">
          <h3>{{ editingTask() ? 'Edit Task' : 'Create New Task' }}</h3>
          <form (ngSubmit)="saveTask()" class="task-form">
            <div class="form-row">
              <div class="field"><label>Title</label><input [(ngModel)]="form.title" name="title" required /></div>
              <div class="field"><label>Project</label>
                <select [(ngModel)]="form.projectId" name="projectId">
                  @for (p of projects; track p.id) { <option [value]="p.id">{{ p.name }}</option> }
                </select>
              </div>
            </div>
            <div class="field"><label>Description</label><textarea [(ngModel)]="form.description" name="description" rows="2"></textarea></div>
            <div class="form-row">
              <div class="field"><label>Priority</label>
                <select [(ngModel)]="form.priority" name="priority">
                  <option value="low">Low</option><option value="medium">Medium</option>
                  <option value="high">High</option><option value="critical">Critical</option>
                </select>
              </div>
              <div class="field"><label>Status</label>
                <select [(ngModel)]="form.status" name="status">
                  <option value="todo">To Do</option><option value="in-progress">In Progress</option>
                  <option value="review">Review</option><option value="done">Done</option><option value="blocked">Blocked</option>
                </select>
              </div>
              <div class="field"><label>Est. Hours</label><input type="number" [(ngModel)]="form.estimatedHours" name="est" min="1" /></div>
              <div class="field"><label>Due Date</label><input type="date" [(ngModel)]="form.dueDate" name="due" /></div>
            </div>
            <div class="form-actions">
              <button type="button" class="btn-secondary" (click)="cancelForm()">Cancel</button>
              <button type="submit" class="btn-primary">{{ editingTask() ? 'Update' : 'Create' }}</button>
            </div>
          </form>
        </div>
      }

      <div class="task-board">
        @for (task of filteredTasks(); track task.id) {
          <div class="task-card" [class.overdue]="isOverdue(task)">
            <div class="task-card-header">
              <span class="priority" [class]="task.priority">{{ task.priority }}</span>
              <div class="task-actions">
                <button (click)="editTask(task)" title="Edit">✏️</button>
                <button (click)="openLogModal(task)" title="Log time">⏱️</button>
                <button (click)="deleteTask(task.id)" title="Delete">🗑️</button>
              </div>
            </div>
            <h4>{{ task.title }}</h4>
            <p>{{ task.description }}</p>
            <div class="task-meta">
              <span class="status-badge" [class]="task.status">{{ task.status }}</span>
              <span>{{ task.loggedHours }}/{{ task.estimatedHours }}h</span>
              <span>Due: {{ task.dueDate | date:'MMM d' }}</span>
            </div>
            <select [ngModel]="task.status" (ngModelChange)="updateStatus(task.id, $event)" class="status-select">
              <option value="todo">To Do</option>
              <option value="in-progress">In Progress</option>
              <option value="review">Review</option>
              <option value="done">Done</option>
              <option value="blocked">Blocked</option>
            </select>
          </div>
        }
      </div>

      @if (logModalTask()) {
        <div class="modal-overlay" (click)="logModalTask.set(null)">
          <div class="modal" (click)="$event.stopPropagation()">
            <h3>Log Time — {{ logModalTask()?.title }}</h3>
            <div class="field"><label>Hours</label><input type="number" [(ngModel)]="logHours" min="0.5" step="0.5" /></div>
            <div class="field"><label>Note</label><textarea [(ngModel)]="logNote" rows="2"></textarea></div>
            <div class="form-actions">
              <button class="btn-secondary" (click)="logModalTask.set(null)">Cancel</button>
              <button class="btn-primary" (click)="submitLog()">Log Time</button>
            </div>
          </div>
        </div>
      }
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 1.5rem; }
    .page-header h1 { margin: 0; font-size: 1.75rem; }
    .page-header p { margin: 0.25rem 0 0; color: var(--text-muted); font-size: 0.875rem; }
    .filters { display: flex; gap: 0.5rem; margin-bottom: 1.5rem; flex-wrap: wrap; }
    .filters button { padding: 0.5rem 1rem; border: 1px solid var(--border); border-radius: 8px; background: var(--surface); cursor: pointer; font-size: 0.8125rem; }
    .filters button.active { background: var(--primary); color: white; border-color: var(--primary); }
    .form-panel { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem; }
    .form-panel h3 { margin: 0 0 1rem; }
    .task-form { display: flex; flex-direction: column; gap: 1rem; }
    .form-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 1rem; }
    .field { display: flex; flex-direction: column; gap: 0.375rem; }
    .field label { font-size: 0.8125rem; font-weight: 500; }
    .field input, .field select, .field textarea { padding: 0.5rem; border: 1px solid var(--border); border-radius: 8px; font-size: 0.875rem; background: var(--bg); }
    .form-actions { display: flex; gap: 0.75rem; justify-content: flex-end; }
    .btn-primary { padding: 0.625rem 1.25rem; background: var(--primary); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; }
    .btn-secondary { padding: 0.625rem 1.25rem; background: var(--surface); border: 1px solid var(--border); border-radius: 8px; cursor: pointer; }
    .task-board { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1rem; }
    .task-card { background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1rem; }
    .task-card.overdue { border-left: 3px solid var(--danger); }
    .task-card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem; }
    .priority { font-size: 0.6875rem; padding: 0.125rem 0.5rem; border-radius: 999px; text-transform: uppercase; font-weight: 600; }
    .priority.critical { background: #fee2e2; color: #991b1b; }
    .priority.high { background: #ffedd5; color: #9a3412; }
    .priority.medium { background: #dbeafe; color: #1e40af; }
    .priority.low { background: #f1f5f9; color: #475569; }
    .task-actions button { background: none; border: none; cursor: pointer; padding: 0.25rem; }
    .task-card h4 { margin: 0 0 0.5rem; font-size: 0.9375rem; }
    .task-card p { margin: 0 0 0.75rem; font-size: 0.8125rem; color: var(--text-muted); }
    .task-meta { display: flex; gap: 0.75rem; flex-wrap: wrap; font-size: 0.75rem; color: var(--text-muted); margin-bottom: 0.75rem; }
    .status-badge { padding: 0.125rem 0.5rem; border-radius: 999px; text-transform: capitalize; }
    .status-badge.done { background: #dcfce7; color: #166534; }
    .status-badge.blocked { background: #fee2e2; color: #991b1b; }
    .status-badge.in-progress { background: #dbeafe; color: #1e40af; }
    .status-select { width: 100%; padding: 0.375rem; border: 1px solid var(--border); border-radius: 6px; font-size: 0.8125rem; }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
    .modal { background: var(--surface); border-radius: 12px; padding: 1.5rem; width: 90%; max-width: 400px; }
    .modal h3 { margin: 0 0 1rem; }
  `]
})
export class TasksComponent {
  filter = signal<string>('all');
  showForm = signal(false);
  editingTask = signal<Task | null>(null);
  logModalTask = signal<Task | null>(null);
  logHours = 1;
  logNote = '';
  projects: ReturnType<TaskService['getProjects']>;

  form = {
    title: '',
    description: '',
    projectId: 'proj-1',
    priority: 'medium' as TaskPriority,
    status: 'todo' as TaskStatus,
    estimatedHours: 4,
    dueDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
  };

  constructor(public tasks: TaskService, private auth: AuthService) {
    this.projects = this.tasks.getProjects();
  }

  filteredTasks = () => {
    const all = this.tasks.allTasks();
    const f = this.filter();
    return f === 'all' ? all : all.filter((t) => t.status === f);
  };

  isOverdue(task: Task): boolean {
    return task.status !== 'done' && new Date(task.dueDate) < new Date();
  }

  saveTask(): void {
    const user = this.auth.currentUser();
    if (!user) return;
    if (this.editingTask()) {
      this.tasks.updateTask(this.editingTask()!.id, {
        title: this.form.title,
        description: this.form.description,
        projectId: this.form.projectId,
        priority: this.form.priority,
        status: this.form.status,
        estimatedHours: this.form.estimatedHours,
        dueDate: new Date(this.form.dueDate).toISOString()
      });
    } else {
      this.tasks.createTask({
        title: this.form.title,
        description: this.form.description,
        assigneeId: user.id,
        projectId: this.form.projectId,
        priority: this.form.priority,
        status: this.form.status,
        estimatedHours: this.form.estimatedHours,
        loggedHours: 0,
        dueDate: new Date(this.form.dueDate).toISOString(),
        tags: []
      });
    }
    this.cancelForm();
  }

  editTask(task: Task): void {
    this.editingTask.set(task);
    this.form = {
      title: task.title,
      description: task.description,
      projectId: task.projectId,
      priority: task.priority,
      status: task.status,
      estimatedHours: task.estimatedHours,
      dueDate: task.dueDate.split('T')[0]
    };
    this.showForm.set(true);
  }

  cancelForm(): void {
    this.showForm.set(false);
    this.editingTask.set(null);
    this.resetForm();
  }

  resetForm(): void {
    this.form = {
      title: '', description: '', projectId: 'proj-1',
      priority: 'medium', status: 'todo', estimatedHours: 4,
      dueDate: new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
    };
  }

  updateStatus(id: string, status: TaskStatus): void {
    this.tasks.updateTask(id, { status });
  }

  deleteTask(id: string): void {
    if (confirm('Delete this task?')) this.tasks.deleteTask(id);
  }

  openLogModal(task: Task): void {
    this.logModalTask.set(task);
    this.logHours = 1;
    this.logNote = '';
  }

  submitLog(): void {
    const task = this.logModalTask();
    const user = this.auth.currentUser();
    if (task && user) {
      this.tasks.logTime(task.id, user.id, this.logHours, this.logNote);
      this.logModalTask.set(null);
    }
  }
}

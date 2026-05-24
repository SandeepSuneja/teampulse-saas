import { Injectable, signal, computed } from '@angular/core';
import { Task, TaskLog, Project } from '../models/task.model';
import { SeedService } from './seed.service';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private tasks = signal<Task[]>([]);
  private logs = signal<TaskLog[]>([]);

  allTasks = computed(() => this.tasks());
  allLogs = computed(() => this.logs());

  taskStats = computed(() => {
    const tasks = this.tasks();
    const now = new Date();
    return {
      total: tasks.length,
      todo: tasks.filter((t) => t.status === 'todo').length,
      inProgress: tasks.filter((t) => t.status === 'in-progress').length,
      review: tasks.filter((t) => t.status === 'review').length,
      done: tasks.filter((t) => t.status === 'done').length,
      blocked: tasks.filter((t) => t.status === 'blocked').length,
      overdue: tasks.filter((t) => t.status !== 'done' && new Date(t.dueDate) < now).length,
      completionRate: tasks.length ? Math.round((tasks.filter((t) => t.status === 'done').length / tasks.length) * 100) : 0
    };
  });

  constructor(private seed: SeedService) {
    this.tasks.set(this.seed.getTasks());
    this.logs.set(this.seed.getLogs());
  }

  getProjects(): Project[] {
    return this.seed.getProjects();
  }

  getTaskById(id: string): Task | undefined {
    return this.tasks().find((t) => t.id === id);
  }

  getTasksByAssignee(userId: string): Task[] {
    return this.tasks().filter((t) => t.assigneeId === userId);
  }

  getLogsForTask(taskId: string): TaskLog[] {
    return this.logs().filter((l) => l.taskId === taskId);
  }

  createTask(task: Omit<Task, 'id' | 'createdAt'>): Task {
    const newTask: Task = {
      ...task,
      id: `task-${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    const updated = [...this.tasks(), newTask];
    this.tasks.set(updated);
    this.seed.saveTasks(updated);
    return newTask;
  }

  updateTask(id: string, changes: Partial<Task>): void {
    const updated = this.tasks().map((t) => {
      if (t.id !== id) return t;
      const merged = { ...t, ...changes };
      if (changes.status === 'done' && !merged.completedAt) {
        merged.completedAt = new Date().toISOString();
      }
      return merged;
    });
    this.tasks.set(updated);
    this.seed.saveTasks(updated);
  }

  deleteTask(id: string): void {
    const updated = this.tasks().filter((t) => t.id !== id);
    this.tasks.set(updated);
    this.seed.saveTasks(updated);
  }

  logTime(taskId: string, userId: string, hours: number, note: string): TaskLog {
    const log: TaskLog = {
      id: `log-${Date.now()}`,
      taskId,
      userId,
      hours,
      note,
      loggedAt: new Date().toISOString()
    };
    const task = this.getTaskById(taskId);
    if (task) {
      this.updateTask(taskId, { loggedHours: task.loggedHours + hours });
    }
    const updatedLogs = [...this.logs(), log];
    this.logs.set(updatedLogs);
    this.seed.saveLogs(updatedLogs);
    return log;
  }
}

export type TaskStatus = 'todo' | 'in-progress' | 'review' | 'done' | 'blocked';
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

export interface Task {
  id: string;
  title: string;
  description: string;
  assigneeId: string;
  status: TaskStatus;
  priority: TaskPriority;
  estimatedHours: number;
  loggedHours: number;
  dueDate: string;
  createdAt: string;
  completedAt?: string;
  tags: string[];
  projectId: string;
}

export interface TaskLog {
  id: string;
  taskId: string;
  userId: string;
  hours: number;
  note: string;
  loggedAt: string;
}

export interface Project {
  id: string;
  name: string;
  color: string;
  description: string;
}

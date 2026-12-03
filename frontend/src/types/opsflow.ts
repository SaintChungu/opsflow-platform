export type Role = 'ADMIN' | 'MANAGER' | 'MEMBER';
export type ProjectStatus = 'ACTIVE' | 'ARCHIVED';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';

export interface User {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  description?: string | null;
  status: ProjectStatus;
  ownerId: string;
  owner?: { id: string; fullName: string; email: string };
  _count?: { tasks: number };
  tasks?: Task[];
  createdAt: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string | null;
  status: TaskStatus;
  priority: Priority;
  dueDate?: string | null;
  projectId: string;
  project?: { id: string; name: string };
  assigneeId?: string | null;
  assignee?: { id: string; fullName: string; email: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  userId: string;
  details?: string | null;
  createdAt: string;
  user: { id: string; fullName: string; email: string; role?: Role };
}

export interface DashboardStats {
  projects: { total: number; active: number };
  tasksByStatus: Record<string, number>;
  tasksByPriority: Record<string, number>;
  recentActivity: AuditLog[];
}
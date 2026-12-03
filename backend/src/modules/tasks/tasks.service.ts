import { Priority, TaskStatus } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { logAudit } from '../../utils/audit';
import { CreateTaskInput, UpdateTaskInput } from './tasks.schema';

export interface TaskFilters {
  projectId?: string;
  status?: TaskStatus;
  priority?: Priority;
  assigneeId?: string;
}

export const createTask = async (userId: string, input: CreateTaskInput) => {
  const project = await prisma.project.findUnique({ where: { id: input.projectId } });
  if (!project) {
    const err = new Error('Target project not found') as Error & { statusCode?: number };
    err.statusCode = 404;
    throw err;
  }

  if (input.assigneeId) {
    const assignee = await prisma.user.findUnique({ where: { id: input.assigneeId } });
    if (!assignee) {
      const err = new Error('Assignee user not found') as Error & { statusCode?: number };
      err.statusCode = 404;
      throw err;
    }
  }

  const task = await prisma.task.create({
    data: {
      title: input.title,
      description: input.description,
      status: input.status ?? TaskStatus.TODO,
      priority: input.priority ?? Priority.MEDIUM,
      dueDate: input.dueDate ? new Date(input.dueDate) : undefined,
      projectId: input.projectId,
      assigneeId: input.assigneeId,
    },
    include: {
      project: { select: { id: true, name: true } },
      assignee: { select: { id: true, fullName: true, email: true } },
    },
  });

  await logAudit({
    action: 'TASK_CREATED',
    entityType: 'Task',
    entityId: task.id,
    userId,
    details: `Created task "${task.title}" in project "${task.project.name}"`,
  });

  return task;
};

export const listTasks = async (filters: TaskFilters) => {
  return prisma.task.findMany({
    where: {
      projectId: filters.projectId,
      status: filters.status,
      priority: filters.priority,
      assigneeId: filters.assigneeId,
    },
    orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
    include: {
      project: { select: { id: true, name: true } },
      assignee: { select: { id: true, fullName: true, email: true } },
    },
  });
};

export const getTaskById = async (taskId: string) => {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: {
      project: { select: { id: true, name: true, status: true } },
      assignee: { select: { id: true, fullName: true, email: true } },
    },
  });

  if (!task) {
    const err = new Error('Task not found') as Error & { statusCode?: number };
    err.statusCode = 404;
    throw err;
  }
  return task;
};

export const updateTask = async (taskId: string, userId: string, input: UpdateTaskInput) => {
  const existing = await prisma.task.findUnique({ where: { id: taskId } });
  if (!existing) {
    const err = new Error('Task not found') as Error & { statusCode?: number };
    err.statusCode = 404;
    throw err;
  }

  if (input.assigneeId) {
    const assignee = await prisma.user.findUnique({ where: { id: input.assigneeId } });
    if (!assignee) {
      const err = new Error('Assignee user not found') as Error & { statusCode?: number };
      err.statusCode = 404;
      throw err;
    }
  }

  const updated = await prisma.task.update({
    where: { id: taskId },
    data: {
      ...input,
      dueDate:
        input.dueDate === undefined
          ? undefined
          : input.dueDate === null
            ? null
            : new Date(input.dueDate),
    },
    include: {
      project: { select: { id: true, name: true } },
      assignee: { select: { id: true, fullName: true, email: true } },
    },
  });

  await logAudit({
    action: 'TASK_UPDATED',
    entityType: 'Task',
    entityId: updated.id,
    userId,
    details: `Updated task "${updated.title}" (status: ${updated.status}, priority: ${updated.priority})`,
  });

  return updated;
};

export const deleteTask = async (taskId: string, userId: string) => {
  const existing = await prisma.task.findUnique({ where: { id: taskId } });
  if (!existing) {
    const err = new Error('Task not found') as Error & { statusCode?: number };
    err.statusCode = 404;
    throw err;
  }

  await prisma.task.delete({ where: { id: taskId } });

  await logAudit({
    action: 'TASK_DELETED',
    entityType: 'Task',
    entityId: taskId,
    userId,
    details: `Deleted task "${existing.title}"`,
  });
};
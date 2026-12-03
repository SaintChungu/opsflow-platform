import { Request, Response, NextFunction } from 'express';
import { Priority, TaskStatus } from '@prisma/client';
import { createTaskSchema, updateTaskSchema } from './tasks.schema';
import {
  createTask,
  listTasks,
  getTaskById,
  updateTask,
  deleteTask,
} from './tasks.service';

export const create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = createTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const task = await createTask(req.user!.userId, parsed.data);
    res.status(201).json({ status: 'ok', data: { task } });
  } catch (error) {
    next(error);
  }
};

export const getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { projectId, status, priority, assigneeId } = req.query;
    const tasks = await listTasks({
      projectId: typeof projectId === 'string' ? projectId : undefined,
      status:
        typeof status === 'string' && Object.values(TaskStatus).includes(status as TaskStatus)
          ? (status as TaskStatus)
          : undefined,
      priority:
        typeof priority === 'string' && Object.values(Priority).includes(priority as Priority)
          ? (priority as Priority)
          : undefined,
      assigneeId: typeof assigneeId === 'string' ? assigneeId : undefined,
    });
    res.status(200).json({ status: 'ok', data: { tasks } });
  } catch (error) {
    next(error);
  }
};

export const getOne = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const task = await getTaskById(req.params.id as string);
    res.status(200).json({ status: 'ok', data: { task } });
  } catch (error) {
    next(error);
  }
};

export const update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = updateTaskSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const task = await updateTask(req.params.id as string, req.user!.userId, parsed.data);
    res.status(200).json({ status: 'ok', data: { task } });
  } catch (error) {
    next(error);
  }
};

export const remove = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await deleteTask(req.params.id as string, req.user!.userId);
    res.status(200).json({ status: 'ok', message: 'Task deleted' });
  } catch (error) {
    next(error);
  }
};
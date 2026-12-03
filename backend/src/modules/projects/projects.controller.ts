import { Request, Response, NextFunction } from 'express';
import { ProjectStatus } from '@prisma/client';
import { createProjectSchema, updateProjectSchema } from './projects.schema';
import {
  createProject,
  listProjects,
  getProjectById,
  updateProject,
  deleteProject,
} from './projects.service';

export const create = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = createProjectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const project = await createProject(req.user!.userId, parsed.data);
    res.status(201).json({ status: 'ok', data: { project } });
  } catch (error) {
    next(error);
  }
};

export const getAll = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const statusParam = req.query.status as ProjectStatus | undefined;
    const status =
      statusParam && Object.values(ProjectStatus).includes(statusParam) ? statusParam : undefined;
    const projects = await listProjects(status);
    res.status(200).json({ status: 'ok', data: { projects } });
  } catch (error) {
    next(error);
  }
};

export const getOne = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const project = await getProjectById(req.params.id as string);
    res.status(200).json({ status: 'ok', data: { project } });
  } catch (error) {
    next(error);
  }
};

export const update = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const parsed = updateProjectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        status: 'error',
        message: 'Validation failed',
        errors: parsed.error.flatten().fieldErrors,
      });
      return;
    }

    const project = await updateProject(
      req.params.id as string,
      req.user!.userId,
      req.user!.role,
      parsed.data
    );
    res.status(200).json({ status: 'ok', data: { project } });
  } catch (error) {
    next(error);
  }
};

export const remove = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    await deleteProject(req.params.id as string, req.user!.userId, req.user!.role);
    res.status(200).json({ status: 'ok', message: 'Project deleted' });
  } catch (error) {
    next(error);
  }
};
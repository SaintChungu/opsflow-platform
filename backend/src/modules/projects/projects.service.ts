import { ProjectStatus, Role } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { logAudit } from '../../utils/audit';
import { CreateProjectInput, UpdateProjectInput } from './projects.schema';

export const createProject = async (userId: string, input: CreateProjectInput) => {
  const project = await prisma.project.create({
    data: {
      name: input.name,
      description: input.description,
      status: input.status ?? ProjectStatus.ACTIVE,
      ownerId: userId,
    },
    include: {
      owner: { select: { id: true, fullName: true, email: true } },
      _count: { select: { tasks: true } },
    },
  });

  await logAudit({
    action: 'PROJECT_CREATED',
    entityType: 'Project',
    entityId: project.id,
    userId,
    details: `Created project "${project.name}"`,
  });

  return project;
};

export const listProjects = async (status?: ProjectStatus) => {
  return prisma.project.findMany({
    where: status ? { status } : undefined,
    orderBy: { createdAt: 'desc' },
    include: {
      owner: { select: { id: true, fullName: true, email: true } },
      _count: { select: { tasks: true } },
    },
  });
};

export const getProjectById = async (projectId: string) => {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: {
      owner: { select: { id: true, fullName: true, email: true } },
      tasks: {
        orderBy: { createdAt: 'desc' },
        include: {
          assignee: { select: { id: true, fullName: true, email: true } },
        },
      },
    },
  });

  if (!project) {
    const err = new Error('Project not found') as Error & { statusCode?: number };
    err.statusCode = 404;
    throw err;
  }
  return project;
};

export const updateProject = async (
  projectId: string,
  userId: string,
  userRole: Role,
  input: UpdateProjectInput
) => {
  const existing = await prisma.project.findUnique({ where: { id: projectId } });
  if (!existing) {
    const err = new Error('Project not found') as Error & { statusCode?: number };
    err.statusCode = 404;
    throw err;
  }

  if (existing.ownerId !== userId && userRole !== Role.ADMIN) {
    const err = new Error('Only the project owner or an ADMIN can update this project') as Error & {
      statusCode?: number;
    };
    err.statusCode = 403;
    throw err;
  }

  const updated = await prisma.project.update({
    where: { id: projectId },
    data: input,
    include: {
      owner: { select: { id: true, fullName: true, email: true } },
      _count: { select: { tasks: true } },
    },
  });

  await logAudit({
    action: 'PROJECT_UPDATED',
    entityType: 'Project',
    entityId: updated.id,
    userId,
    details: `Updated project "${updated.name}"`,
  });

  return updated;
};

export const deleteProject = async (projectId: string, userId: string, userRole: Role) => {
  const existing = await prisma.project.findUnique({ where: { id: projectId } });
  if (!existing) {
    const err = new Error('Project not found') as Error & { statusCode?: number };
    err.statusCode = 404;
    throw err;
  }

  if (existing.ownerId !== userId && userRole !== Role.ADMIN) {
    const err = new Error('Only the project owner or an ADMIN can delete this project') as Error & {
      statusCode?: number;
    };
    err.statusCode = 403;
    throw err;
  }

  await prisma.project.delete({ where: { id: projectId } });

  await logAudit({
    action: 'PROJECT_DELETED',
    entityType: 'Project',
    entityId: projectId,
    userId,
    details: `Deleted project "${existing.name}"`,
  });
};
import { Router, Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { prisma } from '../../config/prisma';
import { authenticate, authorizeRoles } from '../../middlewares/auth.middleware';

const router = Router();
router.use(authenticate);

// KPI summary cards & task breakdowns
router.get('/stats', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const [totalProjects, activeProjects, tasksByStatus, tasksByPriority, recentLogs] =
      await Promise.all([
        prisma.project.count(),
        prisma.project.count({ where: { status: 'ACTIVE' } }),
        prisma.task.groupBy({ by: ['status'], _count: { status: true } }),
        prisma.task.groupBy({ by: ['priority'], _count: { priority: true } }),
        prisma.auditLog.findMany({
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: { user: { select: { id: true, fullName: true, email: true } } },
        }),
      ]);

    res.status(200).json({
      status: 'ok',
      data: {
        projects: { total: totalProjects, active: activeProjects },
        tasksByStatus: tasksByStatus.reduce(
          (acc, item) => ({ ...acc, [item.status]: item._count.status }),
          {}
        ),
        tasksByPriority: tasksByPriority.reduce(
          (acc, item) => ({ ...acc, [item.priority]: item._count.priority }),
          {}
        ),
        recentActivity: recentLogs,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Full audit log feed (ADMIN & MANAGER only)
router.get(
  '/audit-logs',
  authorizeRoles(Role.ADMIN, Role.MANAGER),
  async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const logs = await prisma.auditLog.findMany({
        take: 50,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { id: true, fullName: true, email: true, role: true } } },
      });
      res.status(200).json({ status: 'ok', data: { logs } });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
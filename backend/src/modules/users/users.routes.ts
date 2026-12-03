import { Router, Request, Response, NextFunction } from 'express';
import { Role } from '@prisma/client';
import { z } from 'zod';
import { prisma } from '../../config/prisma';
import { authenticate, authorizeRoles } from '../../middlewares/auth.middleware';
import { logAudit } from '../../utils/audit';

const router = Router();
router.use(authenticate);

router.get('/', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    const users = await prisma.user.findMany({
      orderBy: { fullName: 'asc' },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        createdAt: true,
        _count: { select: { tasks: true, projects: true } },
      },
    });
    res.status(200).json({ status: 'ok', data: { users } });
  } catch (error) {
    next(error);
  }
});

const roleSchema = z.object({
  role: z.nativeEnum(Role),
});

router.patch(
  '/:id/role',
  authorizeRoles(Role.ADMIN),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const parsed = roleSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ status: 'error', message: 'Invalid role specified' });
        return;
      }

      const targetId = req.params.id as string;
      const updated = await prisma.user.update({
        where: { id: targetId },
        data: { role: parsed.data.role },
        select: { id: true, email: true, fullName: true, role: true },
      });

      await logAudit({
        action: 'USER_ROLE_UPDATED',
        entityType: 'User',
        entityId: updated.id,
        userId: req.user!.userId,
        details: `Changed ${updated.fullName} role to ${updated.role}`,
      });

      res.status(200).json({ status: 'ok', data: { user: updated } });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
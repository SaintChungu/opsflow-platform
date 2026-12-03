import { prisma } from '../config/prisma';

interface LogAuditInput {
  action: string;
  entityType: 'User' | 'Project' | 'Task';
  entityId: string;
  userId: string;
  details?: string;
}

export const logAudit = async (input: LogAuditInput): Promise<void> => {
  await prisma.auditLog.create({
    data: {
      action: input.action,
      entityType: input.entityType,
      entityId: input.entityId,
      userId: input.userId,
      details: input.details,
    },
  });
};
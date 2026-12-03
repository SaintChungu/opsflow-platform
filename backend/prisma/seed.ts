import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient, Role, ProjectStatus, TaskStatus, Priority } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash('Password123!', 12);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@opsflow.co.za' },
    update: { fullName: 'Kabelo Mahlangu', role: Role.ADMIN },
    create: {
      email: 'admin@opsflow.co.za',
      passwordHash,
      fullName: 'Kabelo Mahlangu',
      role: Role.ADMIN,
    },
  });

  const manager = await prisma.user.upsert({
    where: { email: 'manager@opsflow.co.za' },
    update: { fullName: 'Lerato Ndlovu', role: Role.MANAGER },
    create: {
      email: 'manager@opsflow.co.za',
      passwordHash,
      fullName: 'Lerato Ndlovu',
      role: Role.MANAGER,
    },
  });

  const member = await prisma.user.upsert({
    where: { email: 'member@opsflow.co.za' },
    update: { fullName: 'Sipho Khumalo', role: Role.MEMBER },
    create: {
      email: 'member@opsflow.co.za',
      passwordHash,
      fullName: 'Sipho Khumalo',
      role: Role.MEMBER,
    },
  });

  await prisma.task.deleteMany();
  await prisma.project.deleteMany();

  const p1 = await prisma.project.create({
    data: {
      name: 'Tshwane North & Soshanguve Fibre SLA',
      description: 'Core backhaul redundancy, inverter failover checks, and last-mile enterprise uptime.',
      status: ProjectStatus.ACTIVE,
      ownerId: manager.id,
    },
  });

  const p2 = await prisma.project.create({
    data: {
      name: 'Sandton Fintech Clearing Gateway',
      description: 'POPIA data-residency audit, ISO-20022 webhook latency, and failover drills.',
      status: ProjectStatus.ACTIVE,
      ownerId: admin.id,
    },
  });

  const p3 = await prisma.project.create({
    data: {
      name: 'Midrand & Ekurhuleni Fleet Telemetry',
      description: 'Real-time cold-chain GPS telemetry and N1 corridor depot dispatch automation.',
      status: ProjectStatus.ACTIVE,
      ownerId: manager.id,
    },
  });

  const now = Date.now();
  const day = 86400000;

  await prisma.task.createMany({
    data: [
      {
        title: 'Verify lithium backup failover at Soshanguve POP-04',
        description: 'Confirm 8-hour grid outage autonomy and SNMP battery alerts.',
        status: TaskStatus.IN_PROGRESS,
        priority: Priority.URGENT,
        dueDate: new Date(now - day),
        projectId: p1.id,
        assigneeId: member.id,
      },
      {
        title: 'Splice dual-route fibre ring along Mabopane Highway',
        description: 'Eliminate single point of failure for Pretoria North corporate clients.',
        status: TaskStatus.TODO,
        priority: Priority.HIGH,
        dueDate: new Date(now + 2 * day),
        projectId: p1.id,
        assigneeId: member.id,
      },
      {
        title: 'Sign off POPIA encryption-at-rest compliance report',
        description: 'Required before Q1 banking partner onboarding in Sandton.',
        status: TaskStatus.REVIEW,
        priority: Priority.URGENT,
        dueDate: new Date(now + day),
        projectId: p2.id,
        assigneeId: manager.id,
      },
      {
        title: 'Benchmark PayShap settlement webhook p99 latency',
        description: 'Target sub-180ms processing across JHB cloud region.',
        status: TaskStatus.DONE,
        priority: Priority.HIGH,
        dueDate: new Date(now - 2 * day),
        projectId: p2.id,
        assigneeId: admin.id,
      },
      {
        title: 'Calibrate temperature sensors on 14 OR Tambo reefers',
        description: 'Resolve telemetry drift flagged during morning shift handover.',
        status: TaskStatus.IN_PROGRESS,
        priority: Priority.MEDIUM,
        dueDate: new Date(now + 3 * day),
        projectId: p3.id,
        assigneeId: member.id,
      },
      {
        title: 'Decommission legacy VPN concentrator in Centurion',
        description: 'Migrate remaining depot tablets to zero-trust JWT gateway.',
        status: TaskStatus.DONE,
        priority: Priority.LOW,
        dueDate: new Date(now - 4 * day),
        projectId: p3.id,
        assigneeId: manager.id,
      },
    ],
  });

  await prisma.auditLog.createMany({
    data: [
      {
        action: 'PROJECT_CREATED',
        entityType: 'Project',
        entityId: p1.id,
        userId: manager.id,
        details: 'Launched workstream "Tshwane North & Soshanguve Fibre SLA"',
      },
      {
        action: 'SLA_ESCALATED',
        entityType: 'Task',
        entityId: p1.id,
        userId: admin.id,
        details: 'Flagged Soshanguve POP-04 lithium failover as URGENT SLA priority',
      },
      {
        action: 'COMPLIANCE_REVIEW',
        entityType: 'Task',
        entityId: p2.id,
        userId: manager.id,
        details: 'Moved POPIA encryption sign-off to QA / Review stage',
      },
    ],
  });

  console.log('Gauteng enterprise seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
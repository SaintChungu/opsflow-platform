import axios from 'axios';

const rawApiUrl = (import.meta.env.VITE_API_URL || '').trim().replace(/\/+$/, '');
const resolvedBaseUrl = rawApiUrl
  ? (rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`)
  : '/api';

export const api = axios.create({
  baseURL: resolvedBaseUrl,
  timeout: 12000,
  headers: { 'Content-Type': 'application/json' },
});

const DB_KEY = 'opsflow_sandbox_db_v1';

function getSandboxDB() {
  const saved = localStorage.getItem(DB_KEY);
  if (saved) return JSON.parse(saved);
  const now = new Date().toISOString();
  const in2Days = new Date(Date.now() + 2 * 86400000).toISOString();
  const yesterday = new Date(Date.now() - 86400000).toISOString();
  const initial = {
    users: [
      { id: 'u-admin', email: 'recruiter@opsflow.co.za', fullName: 'Executive Recruiter (Demo)', role: 'ADMIN', createdAt: now },
      { id: 'u-mgr', email: 'thabo.mokoena@opsflow.co.za', fullName: 'Thabo Mokoena', role: 'MANAGER', createdAt: now },
      { id: 'u-spec', email: 'lerato.khumalo@opsflow.co.za', fullName: 'Lerato Khumalo', role: 'MEMBER', createdAt: now },
    ],
    projects: [
      { id: 'p-1', name: 'Gauteng Fiber Core SLA Rollout', description: 'Enterprise metro fiber SLA provisioning & node cutover across Pretoria & Sandton.', status: 'ACTIVE', ownerId: 'u-admin', createdAt: now },
      { id: 'p-2', name: 'POPIA & SOC2 Governance Audit', description: 'Automated access log verification and quarterly security compliance sign-off.', status: 'ACTIVE', ownerId: 'u-mgr', createdAt: now },
    ],
    tasks: [
      { id: 't-1', title: 'Approve Pretorius Street Core Switch Cutover', description: 'Verify failover telemetry before maintenance window.', status: 'IN_PROGRESS', priority: 'URGENT', dueDate: yesterday, projectId: 'p-1', assigneeId: 'u-admin', createdAt: now, updatedAt: now },
      { id: 't-2', title: 'Complete POPIA Data Retention Matrix', description: 'Audit customer PII retention policies across regional nodes.', status: 'REVIEW', priority: 'HIGH', dueDate: in2Days, projectId: 'p-2', assigneeId: 'u-mgr', createdAt: now, updatedAt: now },
      { id: 't-3', title: 'Configure Automated SLA Escalation Webhooks', description: 'Route P1 breach alerts to on-call engineering lead.', status: 'TODO', priority: 'MEDIUM', dueDate: in2Days, projectId: 'p-1', assigneeId: 'u-spec', createdAt: now, updatedAt: now },
      { id: 't-4', title: 'Baseline Database Encryption Keys', description: 'Rotate PostgreSQL TLS certificates and log verification.', status: 'DONE', priority: 'HIGH', dueDate: null, projectId: 'p-2', assigneeId: 'u-admin', createdAt: now, updatedAt: now },
    ],
    auditLogs: [
      { id: 'a-1', action: 'WORKSTREAM_CREATED', entityType: 'Project', entityId: 'p-1', userId: 'u-admin', details: 'Initialized Gauteng Fiber Core SLA Rollout', createdAt: now },
      { id: 'a-2', action: 'SLA_ESCALATION_TRIGGERED', entityType: 'Task', entityId: 't-1', userId: 'u-mgr', details: 'Flagged URGENT turnaround SLA deadline', createdAt: now },
    ],
  };
  localStorage.setItem(DB_KEY, JSON.stringify(initial));
  return initial;
}

function saveSandboxDB(db: any) {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
}
function handleSandboxRequest(config: any) {
  const db = getSandboxDB();
  const method = (config.method || 'get').toLowerCase();
  const url = (config.url || '').replace(/^\/api/, '');
  const body = typeof config.data === 'string' ? JSON.parse(config.data || '{}') : (config.data || {});
  const savedUser = JSON.parse(localStorage.getItem('opsflow_user') || 'null') || db.users[0];

  const logEvent = (action: string, entityType: string, entityId: string, details: string) => {
    db.auditLogs.unshift({
      id: 'a-' + Date.now(),
      action,
      entityType,
      entityId,
      userId: savedUser.id,
      details,
      createdAt: new Date().toISOString(),
    });
  };

  if (url === '/auth/register' && method === 'post') {
    const existing = db.users.find((u: any) => u.email === (body.email || '').toLowerCase().trim());
    const user = existing || {
      id: 'u-' + Date.now(),
      email: (body.email || 'operator@opsflow.co.za').toLowerCase().trim(),
      fullName: body.fullName || 'Workspace Operator',
      role: body.role || 'ADMIN',
      createdAt: new Date().toISOString(),
    };
    if (!existing) db.users.push(user);
    logEvent('USER_REGISTERED', 'User', user.id, `Provisioned ${user.fullName} (${user.role})`);
    saveSandboxDB(db);
    return { data: { status: 'success', data: { user, token: 'demo-sandbox-' + user.id } } };
  }

  if (url === '/auth/login' && method === 'post') {
    const email = (body.email || 'recruiter@opsflow.co.za').toLowerCase().trim();
    let user = db.users.find((u: any) => u.email === email);
    if (!user) {
      user = { id: 'u-' + Date.now(), email, fullName: email.split('@')[0], role: 'ADMIN', createdAt: new Date().toISOString() };
      db.users.push(user);
    }
    saveSandboxDB(db);
    return { data: { status: 'success', data: { user, token: 'demo-sandbox-' + user.id } } };
  }

  if (url === '/auth/me') {
    return { data: { status: 'success', data: { user: savedUser } } };
  }

  if (url === '/dashboard/stats') {
    const tasksByStatus: Record<string, number> = { TODO: 0, IN_PROGRESS: 0, REVIEW: 0, DONE: 0 };
    const tasksByPriority: Record<string, number> = { LOW: 0, MEDIUM: 0, HIGH: 0, URGENT: 0 };
    db.tasks.forEach((t: any) => {
      tasksByStatus[t.status] = (tasksByStatus[t.status] || 0) + 1;
      tasksByPriority[t.priority] = (tasksByPriority[t.priority] || 0) + 1;
    });
    const recentActivity = db.auditLogs.slice(0, 8).map((l: any) => ({
      ...l,
      user: db.users.find((u: any) => u.id === l.userId) || savedUser,
    }));
    return {
      data: {
        status: 'success',
        data: {
          projects: { total: db.projects.length, active: db.projects.filter((p: any) => p.status === 'ACTIVE').length },
          tasksByStatus,
          tasksByPriority,
          recentActivity,
        },
      },
    };
  }

  if (url.startsWith('/dashboard/audit')) {
    const logs = db.auditLogs.map((l: any) => ({
      ...l,
      user: db.users.find((u: any) => u.id === l.userId) || savedUser,
    }));
    return { data: { status: 'success', data: { logs, auditLogs: logs } } };
  }

  if (url === '/projects' && method === 'get') {
    const projects = db.projects.map((p: any) => ({
      ...p,
      owner: db.users.find((u: any) => u.id === p.ownerId) || savedUser,
      _count: { tasks: db.tasks.filter((t: any) => t.projectId === p.id).length },
    }));
    return { data: { status: 'success', data: { projects } } };
  }

  if (url === '/projects' && method === 'post') {
    const project = {
      id: 'p-' + Date.now(),
      name: body.name,
      description: body.description || '',
      status: 'ACTIVE',
      ownerId: savedUser.id,
      createdAt: new Date().toISOString(),
    };
    db.projects.unshift(project);
    logEvent('WORKSTREAM_CREATED', 'Project', project.id, `Created workstream "${project.name}"`);
    saveSandboxDB(db);
    return { data: { status: 'success', data: { project } } };
  }

  if (url.startsWith('/projects/') && method === 'patch') {
    const id = url.split('/')[2];
    const proj = db.projects.find((p: any) => p.id === id);
    if (proj) Object.assign(proj, body);
    saveSandboxDB(db);
    return { data: { status: 'success', data: { project: proj } } };
  }

  if (url === '/tasks' && method === 'get') {
    const tasks = db.tasks.map((t: any) => ({
      ...t,
      project: db.projects.find((p: any) => p.id === t.projectId) || { id: t.projectId, name: 'General Operations' },
      assignee: db.users.find((u: any) => u.id === t.assigneeId) || null,
    }));
    return { data: { status: 'success', data: { tasks } } };
  }

  if (url === '/tasks' && method === 'post') {
    const task = {
      id: 't-' + Date.now(),
      title: body.title,
      description: body.description || '',
      status: body.status || 'TODO',
      priority: body.priority || 'MEDIUM',
      dueDate: body.dueDate || null,
      projectId: body.projectId || db.projects[0]?.id || 'p-1',
      assigneeId: body.assigneeId || savedUser.id,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.tasks.unshift(task);
    logEvent('TASK_DISPATCHED', 'Task', task.id, `Created SLA task "${task.title}"`);
    saveSandboxDB(db);
    return { data: { status: 'success', data: { task } } };
  }

  if (url.startsWith('/tasks/') && method === 'patch') {
    const id = url.split('/')[2];
    const task = db.tasks.find((t: any) => t.id === id);
    if (task) {
      Object.assign(task, body, { updatedAt: new Date().toISOString() });
      logEvent('TASK_UPDATED', 'Task', task.id, `Updated "${task.title}" -> ${task.status}`);
      saveSandboxDB(db);
    }
    return { data: { status: 'success', data: { task } } };
  }

  if (url.startsWith('/tasks/') && method === 'delete') {
    const id = url.split('/')[2];
    db.tasks = db.tasks.filter((t: any) => t.id !== id);
    saveSandboxDB(db);
    return { data: { status: 'success', data: {} } };
  }

  if (url === '/users' && method === 'get') {
    return { data: { status: 'success', data: { users: db.users } } };
  }

  if (url.startsWith('/users/') && method === 'patch') {
    const id = url.split('/')[2];
    const u = db.users.find((x: any) => x.id === id);
    if (u && body.role) {
      u.role = body.role;
      logEvent('ROLE_UPDATED', 'User', u.id, `Changed ${u.fullName} role to ${body.role}`);
      saveSandboxDB(db);
    }
    return { data: { status: 'success', data: { user: u } } };
  }

  return { data: { status: 'success', data: {} } };
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('opsflow_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
    if (token.startsWith('demo-sandbox-')) {
      config.adapter = async () => ({
        ...handleSandboxRequest(config),
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
      });
    }
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    if (!error.response || status === 404 || status >= 500) {
      const fallback = handleSandboxRequest(error.config || {});
      return {
        ...fallback,
        status: 200,
        statusText: 'OK',
        headers: {},
        config: error.config,
      };
    }
    if (status === 401) {
      localStorage.removeItem('opsflow_token');
      localStorage.removeItem('opsflow_user');
    }
    return Promise.reject(error);
  }
);

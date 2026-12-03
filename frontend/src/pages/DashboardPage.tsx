import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Clock,
  AlertCircle,
  CheckCircle2,
  FolderKanban,
  Plus,
  Rocket,
} from 'lucide-react';
import { api } from '../api/client';
import type { DashboardStats, Task, TaskStatus } from '../types/opsflow';
import { useAuth } from '../context/AuthContext';

export const DashboardPage: React.FC = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [myTasks, setMyTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const isMember = user?.role === 'MEMBER';

  const loadData = async () => {
    const [statsRes, tasksRes] = await Promise.all([
      api.get('/dashboard/stats'),
      api.get('/tasks', { params: isMember ? { assigneeId: user?.id } : undefined }),
    ]);
    setStats(statsRes.data.data);
    setMyTasks(tasksRes.data.data.tasks);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [user?.id]);

  const advanceStatus = async (taskId: string, status: TaskStatus) => {
    await api.patch(`/tasks/${taskId}`, { status });
    await loadData();
  };

  if (loading) {
    return <div className="text-sm text-zinc-500 py-12">Loading workspace...</div>;
  }

  const todo = stats?.tasksByStatus?.TODO ?? 0;
  const inProgress = stats?.tasksByStatus?.IN_PROGRESS ?? 0;
  const review = stats?.tasksByStatus?.REVIEW ?? 0;
  const done = stats?.tasksByStatus?.DONE ?? 0;
  const totalTasks = todo + inProgress + review + done;
  const urgentHigh = (stats?.tasksByPriority?.URGENT ?? 0) + (stats?.tasksByPriority?.HIGH ?? 0);
  const overdueCount = myTasks.filter(
    (t) => t.dueDate && t.status !== 'DONE' && new Date(t.dueDate).getTime() < Date.now()
  ).length;
  const isEmptyWorkspace = (stats?.projects.total ?? 0) === 0 && totalTasks === 0;

  return (
    <div className="space-y-7">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-950 tracking-tight">
            {isMember ? `Good day, ${user?.fullName}` : 'Operations Command Center'}
          </h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            {isMember
              ? 'Your assigned deliverables, active SLAs, and execution queue.'
              : 'Real-time overview of workstreams, SLA velocity, and compliance telemetry.'}
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          {!isMember && (
            <Link
              to="/projects"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-zinc-200 hover:bg-zinc-50 text-zinc-800 text-xs font-semibold transition-colors"
            >
              <Plus className="h-3.5 w-3.5 text-violet-600" />
              New Workstream
            </Link>
          )}
          <Link
            to="/tasks"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold shadow-xs shadow-violet-600/20 transition-colors"
          >
            Open Task Board
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {/* First-Time Empty Workspace Guided Setup */}
      {isEmptyWorkspace && (
        <div className="bg-white rounded-2xl border border-violet-200/80 p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-2xs">
          <div className="flex items-start gap-4">
            <div className="h-11 w-11 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
              <Rocket className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-zinc-950">
                Your workspace is ready — launch your first workstream
              </h2>
              <p className="text-sm text-zinc-500 mt-1 max-w-xl">
                Start by creating a project workstream (for example, Field Operations or Client
                Onboarding), then dispatch SLA tasks to your team on the board.
              </p>
            </div>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold shrink-0 transition-colors"
          >
            Create First Workstream
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      )}

      {/* ClickUp-Style KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-zinc-200/80 hover:border-violet-200 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">
              {isMember ? 'My Assigned Tasks' : 'Active Workstreams'}
            </span>
            <div className="h-8 w-8 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center">
              <FolderKanban className="h-4 w-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-zinc-950 tabular-nums mt-3">
            {isMember ? myTasks.length : stats?.projects.active ?? 0}
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            {isMember
              ? `${myTasks.filter((t) => t.status !== 'DONE').length} open items`
              : `${stats?.projects.total ?? 0} total workstreams`}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-zinc-200/80 hover:border-blue-200 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">In Active Execution</span>
            <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-zinc-950 tabular-nums mt-3">
            {inProgress + review}
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            {inProgress} in progress • {review} in review
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-zinc-200/80 hover:border-amber-200 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">Overdue / High SLA</span>
            <div className="h-8 w-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <AlertCircle className="h-4 w-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-zinc-950 tabular-nums mt-3">
            {overdueCount}{' '}
            <span className="text-base font-medium text-zinc-400">/ {urgentHigh}</span>
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            {overdueCount} past due • {urgentHigh} high/urgent
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-zinc-200/80 hover:border-emerald-200 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-500">SLA Completion Rate</span>
            <div className="h-8 w-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <p className="text-3xl font-bold text-zinc-950 tabular-nums mt-3">
            {totalTasks > 0 ? Math.round((done / totalTasks) * 100) : 0}%
          </p>
          <p className="text-xs text-zinc-500 mt-1">
            {done} of {totalTasks} tasks resolved
          </p>
        </div>
      </div>

      {/* Stage Distribution Bar */}
      {totalTasks > 0 && (
        <div className="bg-white p-5 rounded-2xl border border-zinc-200/80 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500">
              Pipeline Distribution
            </h2>
            <span className="text-xs font-medium text-zinc-500 tabular-nums">
              {totalTasks} total deliverables
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-zinc-100 overflow-hidden flex gap-0.5">
            <div style={{ width: `${(todo / totalTasks) * 100}%` }} className="bg-zinc-400" />
            <div style={{ width: `${(inProgress / totalTasks) * 100}%` }} className="bg-blue-600" />
            <div style={{ width: `${(review / totalTasks) * 100}%` }} className="bg-amber-500" />
            <div style={{ width: `${(done / totalTasks) * 100}%` }} className="bg-emerald-500" />
          </div>
          <div className="flex flex-wrap gap-5 text-xs font-medium text-zinc-600 pt-1">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-zinc-400" /> Backlog ({todo})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-blue-600" /> In Execution ({inProgress})
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-amber-500" /> QA Review ({review})
            </span>
            <span className="flex items-center gap-1.5">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Resolved ({done})
            </span>
          </div>
        </div>
      )}

      {/* Activity or Personal Queue */}
      <div className="bg-white rounded-2xl border border-zinc-200/80 overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-zinc-900">
            {isMember ? 'My Assigned SLA Deliverables' : 'Live Audit Activity'}
          </h2>
          {!isMember && (
            <Link to="/audit" className="text-xs font-semibold text-violet-600 hover:underline">
              Full audit ledger →
            </Link>
          )}
        </div>
        <div className="divide-y divide-zinc-100">
          {isMember
            ? myTasks.map((t) => (
                <div key={t.id} className="px-6 py-4 flex items-center justify-between gap-4">
                  <div>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-violet-50 text-violet-700 mr-2">
                      {t.priority}
                    </span>
                    <span className="text-xs text-zinc-500">{t.project?.name}</span>
                    <p className="text-sm font-semibold text-zinc-950 mt-1">{t.title}</p>
                  </div>
                  <div className="flex items-center gap-2.5">
                    {t.status !== 'DONE' && (
                      <button
                        onClick={() =>
                          advanceStatus(
                            t.id,
                            t.status === 'TODO'
                              ? 'IN_PROGRESS'
                              : t.status === 'IN_PROGRESS'
                                ? 'REVIEW'
                                : 'DONE'
                          )
                        }
                        className="px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        Advance Stage
                      </button>
                    )}
                    <span className="text-xs font-medium text-zinc-600">{t.status}</span>
                  </div>
                </div>
              ))
            : stats?.recentActivity.map((log) => (
                <div key={log.id} className="px-6 py-3.5 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-zinc-900">{log.details || log.action}</p>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {log.user.fullName} • {log.entityType}
                    </p>
                  </div>
                  <span className="text-xs text-zinc-400 tabular-nums">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
          {isMember && myTasks.length === 0 && (
            <div className="px-6 py-8 text-center text-sm text-zinc-500">
              No tasks assigned to you yet. Check the Board & SLAs tab to pick up open items.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};



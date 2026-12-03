import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, User as UserIcon, Trash2, Search, Calendar, FolderKanban } from 'lucide-react';
import { api } from '../api/client';
import type { Task, Project, User, TaskStatus, Priority } from '../types/opsflow';

const COLUMNS: { key: TaskStatus; label: string; dot: string; bar: string }[] = [
  { key: 'TODO', label: 'Backlog', dot: 'bg-zinc-400', bar: 'border-t-zinc-400' },
  { key: 'IN_PROGRESS', label: 'In Execution', dot: 'bg-blue-600', bar: 'border-t-blue-600' },
  { key: 'REVIEW', label: 'QA / Review', dot: 'bg-amber-500', bar: 'border-t-amber-500' },
  { key: 'DONE', label: 'Resolved', dot: 'bg-emerald-500', bar: 'border-t-emerald-500' },
];

const PRIORITY_BADGE: Record<Priority, string> = {
  URGENT: 'bg-red-50 text-red-700 border-red-200',
  HIGH: 'bg-amber-50 text-amber-800 border-amber-200',
  MEDIUM: 'bg-violet-50 text-violet-700 border-violet-200',
  LOW: 'bg-zinc-100 text-zinc-700 border-zinc-200',
};

export const TasksBoardPage: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [title, setTitle] = useState('');
  const [projectId, setProjectId] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const [priority, setPriority] = useState<Priority>('MEDIUM');
  const [dueDate, setDueDate] = useState('');
  const [search, setSearch] = useState('');
  const [filterProject, setFilterProject] = useState('');
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    const [tRes, pRes, uRes] = await Promise.all([
      api.get('/tasks'),
      api.get('/projects'),
      api.get('/users'),
    ]);
    setTasks(tRes.data.data.tasks);
    const loadedProjects = pRes.data.data.projects;
    setProjects(loadedProjects);
    setUsers(uRes.data.data.users);
    if (!projectId && loadedProjects.length > 0) {
      setProjectId(loadedProjects[0].id);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !projectId) return;
    await api.post('/tasks', {
      title,
      projectId,
      priority,
      assigneeId: assigneeId || undefined,
      dueDate: dueDate ? new Date(dueDate).toISOString() : undefined,
    });
    setTitle('');
    setDueDate('');
    await loadData();
  };

  const handleStatusChange = async (taskId: string, status: TaskStatus) => {
    await api.patch(`/tasks/${taskId}`, { status });
    await loadData();
  };

  const handleDelete = async (taskId: string) => {
    await api.delete(`/tasks/${taskId}`);
    await loadData();
  };

  const filteredTasks = tasks.filter((t) => {
    const matchesSearch =
      !search.trim() ||
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.assignee?.fullName.toLowerCase().includes(search.toLowerCase());
    const matchesProject = !filterProject || t.projectId === filterProject;
    return matchesSearch && matchesProject;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-zinc-950 tracking-tight">Board & SLAs</h1>
          <p className="text-sm text-zinc-500 mt-0.5">
            Track task execution stages, assign specialists, and monitor SLA deadlines.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks or assignees..."
              className="pl-8 pr-3 py-2 text-xs rounded-xl border border-zinc-200 bg-white focus:outline-none focus:border-violet-600"
            />
          </div>
          <select
            value={filterProject}
            onChange={(e) => setFilterProject(e.target.value)}
            className="px-3 py-2 text-xs rounded-xl border border-zinc-200 bg-white focus:outline-none focus:border-violet-600"
          >
            <option value="">All Workstreams</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!loading && projects.length === 0 ? (
        <div className="bg-white rounded-2xl border border-zinc-200/80 p-10 text-center space-y-3">
          <div className="h-10 w-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center mx-auto">
            <FolderKanban className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-bold text-zinc-900">Create a workstream first</h3>
          <p className="text-xs text-zinc-500 max-w-md mx-auto">
            Tasks belong to a workstream. Create your first workstream to start dispatching SLA
            deliverables on this board.
          </p>
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold"
          >
            Go to Workstreams
          </Link>
        </div>
      ) : (
        <>
          <form
            onSubmit={handleCreate}
            className="bg-white p-4 rounded-2xl border border-zinc-200/80 grid grid-cols-1 md:grid-cols-6 gap-3 items-end"
          >
            <div className="md:col-span-2">
              <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                Task title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Describe deliverable..."
                className="w-full px-3 py-2 rounded-xl border border-zinc-300 text-xs focus:outline-none focus:border-violet-600"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                Workstream
              </label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                required
                className="w-full px-2.5 py-2 rounded-xl border border-zinc-300 text-xs bg-white"
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                Priority & Assignee
              </label>
              <div className="flex gap-1.5">
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value as Priority)}
                  className="w-1/2 px-2 py-2 rounded-xl border border-zinc-300 text-xs bg-white"
                >
                  <option value="LOW">LOW</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="HIGH">HIGH</option>
                  <option value="URGENT">URGENT</option>
                </select>
                <select
                  value={assigneeId}
                  onChange={(e) => setAssigneeId(e.target.value)}
                  className="w-1/2 px-2 py-2 rounded-xl border border-zinc-300 text-xs bg-white"
                >
                  <option value="">Unassigned</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.fullName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-zinc-600 mb-1">
                SLA Deadline
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-2.5 py-2 rounded-xl border border-zinc-300 text-xs bg-white"
              />
            </div>

            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold shadow-xs shadow-violet-600/20 transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              Add Task
            </button>
          </form>

          {loading ? (
            <div className="text-sm text-zinc-500">Loading board...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
              {COLUMNS.map((col) => {
                const colTasks = filteredTasks.filter((t) => t.status === col.key);
                return (
                  <div
                    key={col.key}
                    className={`bg-zinc-100/75 rounded-2xl p-3 border border-zinc-200/80 border-t-4 ${col.bar} flex flex-col gap-2.5 min-h-[450px]`}
                  >
                    <div className="flex items-center justify-between px-1 py-0.5">
                      <div className="flex items-center gap-2">
                        <span className={`h-2 w-2 rounded-full ${col.dot}`} />
                        <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-700">
                          {col.label}
                        </h3>
                      </div>
                      <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-white text-zinc-700 border border-zinc-200 tabular-nums">
                        {colTasks.length}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {colTasks.map((task) => {
                        const isOverdue =
                          task.dueDate &&
                          task.status !== 'DONE' &&
                          new Date(task.dueDate).getTime() < Date.now();
                        return (
                          <div
                            key={task.id}
                            className="bg-white p-3.5 rounded-xl border border-zinc-200/90 hover:border-violet-300 transition-colors space-y-2.5 shadow-2xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-1.5">
                                <span
                                  className={`px-2 py-0.5 text-[10px] font-bold rounded-md border ${PRIORITY_BADGE[task.priority]}`}
                                >
                                  {task.priority}
                                </span>
                                {isOverdue && (
                                  <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-md bg-red-600 text-white">
                                    OVERDUE
                                  </span>
                                )}
                              </div>
                              <button
                                onClick={() => handleDelete(task.id)}
                                title="Remove task"
                                className="text-zinc-400 hover:text-red-600 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>

                            <p className="text-sm font-semibold text-zinc-950 leading-snug">
                              {task.title}
                            </p>
                            <p className="text-[11px] font-medium text-violet-600">
                              {task.project?.name}
                            </p>

                            {task.dueDate && (
                              <div
                                className={
                                  isOverdue
                                    ? 'flex items-center gap-1 text-[11px] tabular-nums text-red-600 font-semibold'
                                    : 'flex items-center gap-1 text-[11px] tabular-nums text-zinc-500'
                                }
                              >
                                <Calendar className="h-3 w-3" />
                                <span>Due {new Date(task.dueDate).toLocaleDateString()}</span>
                              </div>
                            )}

                            <div className="pt-2 border-t border-zinc-100 flex items-center justify-between gap-2">
                              <span className="inline-flex items-center gap-1 text-xs text-zinc-600 truncate">
                                <UserIcon className="h-3 w-3 shrink-0 text-zinc-400" />
                                {task.assignee?.fullName || 'Unassigned'}
                              </span>

                              <select
                                value={task.status}
                                onChange={(e) =>
                                  handleStatusChange(task.id, e.target.value as TaskStatus)
                                }
                                className="text-xs font-medium border border-zinc-200 rounded-lg px-2 py-1 bg-zinc-50 text-zinc-800"
                              >
                                <option value="TODO">Backlog</option>
                                <option value="IN_PROGRESS">In Execution</option>
                                <option value="REVIEW">QA / Review</option>
                                <option value="DONE">Resolved</option>
                              </select>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};

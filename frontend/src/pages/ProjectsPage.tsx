import React, { useEffect, useState } from 'react';
import { FolderKanban, Plus, Archive, CheckCircle } from 'lucide-react';
import { api } from '../api/client';
import type { Project } from '../types/opsflow';
import { useAuth } from '../context/AuthContext';

export const ProjectsPage: React.FC = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);

  const canManage = user?.role === 'ADMIN' || user?.role === 'MANAGER';

  const loadProjects = async () => {
    const res = await api.get('/projects');
    setProjects(res.data.data.projects);
    setLoading(false);
  };

  useEffect(() => {
    loadProjects();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setCreating(true);
    try {
      await api.post('/projects', { name, description });
      setName('');
      setDescription('');
      await loadProjects();
    } finally {
      setCreating(false);
    }
  };

  const toggleStatus = async (project: Project) => {
    const nextStatus = project.status === 'ACTIVE' ? 'ARCHIVED' : 'ACTIVE';
    await api.patch(`/projects/${project.id}`, { status: nextStatus });
    await loadProjects();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-950 tracking-tight">Workstreams</h1>
        <p className="text-sm text-zinc-500 mt-0.5">
          Organize operational initiatives, assign ownership, and control active lifecycles.
        </p>
      </div>

      {canManage && (
        <form
          onSubmit={handleCreate}
          className="bg-white p-5 rounded-2xl border border-zinc-200/80 grid grid-cols-1 md:grid-cols-3 gap-4 items-end"
        >
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
              Workstream name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Regional Infrastructure Rollout"
              className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-violet-600/20 focus:border-violet-600"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-700 mb-1.5">
              Scope & objectives
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Key deliverables and SLA targets"
              className="w-full px-3.5 py-2 rounded-xl border border-zinc-300 text-sm focus:outline-none focus:ring-2 focus:ring-violet-600/20 focus:border-violet-600"
            />
          </div>
          <button
            type="submit"
            disabled={creating}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold shadow-xs shadow-violet-600/20 transition-colors cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            {creating ? 'Creating...' : 'Create Workstream'}
          </button>
        </form>
      )}

      {loading ? (
        <div className="text-sm text-zinc-500">Loading workstreams...</div>
      ) : projects.length === 0 ? (
        <div className="bg-white rounded-2xl border border-zinc-200/80 p-10 text-center space-y-2">
          <div className="h-10 w-10 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center mx-auto">
            <FolderKanban className="h-5 w-5" />
          </div>
          <h3 className="text-sm font-bold text-zinc-900">No workstreams created yet</h3>
          <p className="text-xs text-zinc-500 max-w-md mx-auto">
            Use the form above to create your first workstream so your team can begin tracking
            tasks and SLA deadlines.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((project) => (
            <div
              key={project.id}
              className="bg-white p-5 rounded-2xl border border-zinc-200/80 hover:border-violet-200 transition-colors flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="h-8 w-8 rounded-lg bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
                      <FolderKanban className="h-4 w-4" />
                    </div>
                    <h3 className="font-bold text-sm text-zinc-950">{project.name}</h3>
                  </div>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase ${
                      project.status === 'ACTIVE'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-zinc-100 text-zinc-600 border border-zinc-200'
                    }`}
                  >
                    {project.status}
                  </span>
                </div>
                <p className="text-xs text-zinc-500 mt-3 leading-relaxed">
                  {project.description || 'No scope description provided.'}
                </p>
              </div>

              <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-500">
                <div>
                  <p className="font-medium text-zinc-700">Lead: {project.owner?.fullName}</p>
                  <p className="tabular-nums">{project._count?.tasks ?? 0} tasks</p>
                </div>
                {canManage && (
                  <button
                    onClick={() => toggleStatus(project)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-zinc-200 hover:bg-zinc-50 text-zinc-700 font-medium cursor-pointer"
                  >
                    {project.status === 'ACTIVE' ? (
                      <>
                        <Archive className="h-3.5 w-3.5" /> Archive
                      </>
                    ) : (
                      <>
                        <CheckCircle className="h-3.5 w-3.5" /> Activate
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { Shield } from 'lucide-react';
import { api } from '../api/client';
import type { Role } from '../types/opsflow';
import { useAuth } from '../context/AuthContext';

interface TeamMember {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  createdAt: string;
  _count?: { tasks: number; projects: number };
}

export const TeamPage: React.FC = () => {
  const { user: currentUser } = useAuth();
  const [members, setMembers] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  const loadMembers = async () => {
    const res = await api.get('/users');
    setMembers(res.data.data.users);
    setLoading(false);
  };

  useEffect(() => {
    loadMembers();
  }, []);

  const handleRoleChange = async (userId: string, role: Role) => {
    await api.patch(`/users/${userId}/role`, { role });
    await loadMembers();
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-zinc-200 pb-6">
        <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
          Access Control & RBAC
        </p>
        <h1 className="text-2xl font-semibold text-zinc-950 tracking-tight mt-1">
          Team & Role Governance
        </h1>
        <p className="text-sm text-zinc-500 mt-1">
          Provision workspace permissions across regional managers and field specialists.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center gap-2">
          <Shield className="h-4 w-4 text-zinc-700" />
          <h2 className="text-sm font-semibold text-zinc-900">Active Workspace Operators</h2>
        </div>

        {loading ? (
          <div className="p-6 text-sm text-zinc-500">Loading directory...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 text-xs uppercase text-zinc-500 border-b border-zinc-200">
                <tr>
                  <th className="px-6 py-3 font-medium">Operator</th>
                  <th className="px-6 py-3 font-medium">Workstream Load</th>
                  <th className="px-6 py-3 font-medium">Joined</th>
                  <th className="px-6 py-3 font-medium">Access Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {members.map((m) => (
                  <tr key={m.id} className="hover:bg-zinc-50/70">
                    <td className="px-6 py-4">
                      <p className="font-medium text-zinc-950">{m.fullName}</p>
                      <p className="text-xs text-zinc-500">{m.email}</p>
                    </td>
                    <td className="px-6 py-4 text-xs text-zinc-600 tabular-nums">
                      {m._count?.tasks ?? 0} assigned tasks • {m._count?.projects ?? 0} owned projects
                    </td>
                    <td className="px-6 py-4 text-xs text-zinc-500 tabular-nums">
                      {new Date(m.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={m.role}
                        disabled={m.id === currentUser?.id}
                        onChange={(e) => handleRoleChange(m.id, e.target.value as Role)}
                        className="px-2.5 py-1.5 text-xs font-medium rounded-md border border-zinc-300 bg-white text-zinc-900 disabled:opacity-50"
                      >
                        <option value="ADMIN">ADMIN</option>
                        <option value="MANAGER">MANAGER</option>
                        <option value="MEMBER">MEMBER</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

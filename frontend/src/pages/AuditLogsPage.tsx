import React, { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';
import { api } from '../api/client';
import type { AuditLog } from '../types/opsflow';

export const AuditLogsPage: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard/audit-logs')
      .then((res) => setLogs(res.data.data.logs))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-900">Compliance & Audit Governance</h1>
        <p className="text-sm text-zinc-500 mt-1">
          POPIA-aligned immutable ledger of all user, project, and task mutations.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-zinc-200  overflow-hidden">
        <div className="px-6 py-4 border-b border-zinc-200 flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
          <h2 className="font-semibold text-zinc-900">System Audit Trail (Latest 50 Events)</h2>
        </div>

        {loading ? (
          <div className="p-6 text-zinc-500">Loading compliance logs...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-zinc-50 text-xs uppercase text-zinc-500 border-b border-zinc-200">
                <tr>
                  <th className="px-6 py-3">Timestamp (SAST)</th>
                  <th className="px-6 py-3">Operator</th>
                  <th className="px-6 py-3">Action</th>
                  <th className="px-6 py-3">Entity</th>
                  <th className="px-6 py-3">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-zinc-50/60">
                    <td className="px-6 py-3.5 text-xs text-zinc-500 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="px-6 py-3.5 font-medium text-zinc-900">
                      {log.user.fullName}{' '}
                      <span className="text-xs text-zinc-400">({log.user.role})</span>
                    </td>
                    <td className="px-6 py-3.5">
                      <span className="px-2 py-0.5 text-xs font-semibold rounded bg-zinc-100 text-zinc-700">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-zinc-600">{log.entityType}</td>
                    <td className="px-6 py-3.5 text-zinc-600">{log.details}</td>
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
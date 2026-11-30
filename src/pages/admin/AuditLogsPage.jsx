import React, { useState, useEffect } from 'react';
import { FileClock, Search, Filter, ShieldCheck, User } from 'lucide-react';
import { api } from '../../services/api';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';

export const AuditLogsPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('all');

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const data = await api.audit.getAll({ search, action: actionFilter, limit: 50 });
      setLogs(data.logs || []);
    } catch (e) {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();
  }, [actionFilter]);

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <FileClock className="w-6 h-6 text-sky-600" />
          Security Audit Logs &amp; Compliance Trail
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Immutable system-wide ledger of state-changing operations, access transitions, and detective assignments.
        </p>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            aria-label="Search audit logs by details, IP address, or user name"
            type="text"
            placeholder="Search by details, IP address, or user name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <select
          aria-label="Filter audit logs by action"
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-semibold focus:ring-2 focus:ring-sky-500"
        >
          <option value="all">All Actions</option>
          <option value="LOGIN_SUCCESS">LOGIN_SUCCESS</option>
          <option value="STATUS_CHANGE">STATUS_CHANGE</option>
          <option value="CASE_ASSIGNED">CASE_ASSIGNED</option>
          <option value="REPORT_CREATED">REPORT_CREATED</option>
          <option value="NOTE_ADDED">NOTE_ADDED</option>
          <option value="USER_CREATED">USER_CREATED</option>
          <option value="USER_STATUS_CHANGE">USER_STATUS_CHANGE</option>
        </select>
      </div>

      {loading ? (
        <LoadingSkeleton lines={8} />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                  <th className="py-3.5 px-6">Timestamp</th>
                  <th className="py-3.5 px-4">Action</th>
                  <th className="py-3.5 px-4">User / Actor</th>
                  <th className="py-3.5 px-4">Entity Type</th>
                  <th className="py-3.5 px-4">Activity Description</th>
                  <th className="py-3.5 px-6 text-right">IP Address</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80">
                    <td className="py-3.5 px-6 font-mono text-[11px] text-slate-400">
                      {log.created_at}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-[10px] px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-800">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-slate-800">
                      {log.user_name || 'System / Daemon'}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-500">
                      {log.entity_type}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 max-w-sm truncate">
                      {log.details}
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono text-slate-400 text-[11px]">
                      {log.ip_address}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};


import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldAlert, AlertCircle, Clock, Eye } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';

export const SupervisorEscalationsPage = () => {
  const [urgentCases, setUrgentCases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEscalations = async () => {
      setLoading(true);
      try {
        const data = await api.reports.getAll({ priority: 'urgent' });
        setUrgentCases(data.reports || []);
      } catch (e) {
        // Fallback
      } finally {
        setLoading(false);
      }
    };
    fetchEscalations();
  }, []);

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <ShieldAlert className="w-6 h-6 text-rose-600" />
          Supervisor Escalation Desk
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Priority cases requiring supervisory intervention, immediate triage, or overdue review.
        </p>
      </div>

      {loading ? (
        <LoadingSkeleton lines={6} />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                  <th className="py-3.5 px-6">Case Docket</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4">Location</th>
                  <th className="py-3.5 px-4">Assigned Detective</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {urgentCases.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80">
                    <td className="py-4 px-6 font-mono font-bold text-slate-900">
                      {c.reference_number}
                    </td>
                    <td className="py-4 px-4 font-semibold text-slate-800">
                      {c.category_name}
                    </td>
                    <td className="py-4 px-4">
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td className="py-4 px-4 text-slate-600 max-w-xs truncate">
                      {c.incident_location}
                    </td>
                    <td className="py-4 px-4 text-slate-700 font-medium">
                      {c.assigned_officer_name || <span className="text-rose-600 font-bold">Needs Assignment</span>}
                    </td>
                    <td className="py-4 px-4">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="py-4 px-6 text-right">
                      <Link
                        to={`/officer/cases/${c.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold transition shadow-sm"
                      >
                        <Eye className="w-3.5 h-3.5" /> Action
                      </Link>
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


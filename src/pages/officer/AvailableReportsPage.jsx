import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Files, Search, Building2, Eye, FileSearch } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { EmptyState } from '../../components/common/EmptyState';

export const AvailableReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      try {
        const data = await api.reports.getAll({ scope: 'available' });
        setReports(data.reports || []);
      } catch (e) {
        // Fallback
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Available Precinct Reports
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Newly lodged crime complaints awaiting supervisor assignment in your jurisdictional precinct.
        </p>
      </div>

      {loading ? (
        <div className="bg-white p-8 rounded-3xl border border-slate-200">
          <LoadingSkeleton lines={6} />
        </div>
      ) : reports.length === 0 ? (
        <EmptyState
          icon={Files}
          title="No unassigned reports currently"
          description="All submitted reports in your precinct have been assigned to active investigators."
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                  <th className="py-3.5 px-6">Case Docket</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Location</th>
                  <th className="py-3.5 px-4">Incident Date</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reports.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-6 font-mono font-bold text-slate-900">
                      {r.reference_number}
                    </td>
                    <td className="py-4 px-4 font-semibold text-slate-800">
                      {r.category_name}
                    </td>
                    <td className="py-4 px-4 text-slate-600 truncate max-w-xs">
                      {r.incident_location}
                    </td>
                    <td className="py-4 px-4 text-slate-500 font-medium">
                      {r.incident_date}
                    </td>
                    <td className="py-4 px-4">
                      <PriorityBadge priority={r.priority} />
                    </td>
                    <td className="py-4 px-4">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="py-4 px-6 text-right">
                      <Link
                        to={`/officer/cases/${r.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold transition"
                      >
                        <Eye className="w-3.5 h-3.5" /> View Docket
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


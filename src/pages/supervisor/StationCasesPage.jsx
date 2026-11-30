import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Search, Eye, Filter } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { EmptyState } from '../../components/common/EmptyState';

export const StationCasesPage = () => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchCases = async () => {
    setLoading(true);
    try {
      const data = await api.reports.getAll({
        search,
        status: statusFilter,
      });
      setCases(data.reports || []);
    } catch (e) {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCases();
  }, [statusFilter]);

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          All Station Cases Docket
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Comprehensive inventory of all crime filings lodged under your precinct jurisdiction.
        </p>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            aria-label="Search cases by case ID, address, or assigned detective"
            type="text"
            placeholder="Search by Case ID, address, or assigned detective..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500"
          />
        </div>

        <select
          aria-label="Filter cases by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-sky-500"
        >
          <option value="all">All Case Statuses</option>
          <option value="submitted">Submitted</option>
          <option value="under_review">Under Review</option>
          <option value="assigned">Assigned</option>
          <option value="under_investigation">Under Investigation</option>
          <option value="evidence_collected">Evidence Collected</option>
          <option value="in_court">In Court</option>
          <option value="resolved">Resolved</option>
        </select>
      </div>

      {loading ? (
        <div className="bg-white p-8 rounded-3xl border border-slate-200">
          <LoadingSkeleton lines={6} />
        </div>
      ) : cases.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No station cases found"
          description="No records match your search filter."
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                  <th className="py-3.5 px-6">Case Docket</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Assigned Detective</th>
                  <th className="py-3.5 px-4">Incident Date</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Review</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cases.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-6 font-mono font-bold text-slate-900">
                      {c.reference_number}
                    </td>
                    <td className="py-4 px-4 font-semibold text-slate-800">
                      {c.category_name}
                    </td>
                    <td className="py-4 px-4 text-slate-700">
                      {c.assigned_officer_name || <span className="text-amber-600 font-semibold italic">Unassigned</span>}
                    </td>
                    <td className="py-4 px-4 text-slate-500">
                      {c.incident_date}
                    </td>
                    <td className="py-4 px-4">
                      <PriorityBadge priority={c.priority} />
                    </td>
                    <td className="py-4 px-4">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="py-4 px-6 text-right">
                      <Link
                        to={`/officer/cases/${c.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold transition"
                      >
                        <Eye className="w-3.5 h-3.5" /> Inspect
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


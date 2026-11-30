import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  Calendar, 
  MapPin, 
  Eye, 
  FilePlus, 
  ShieldCheck, 
  FileText,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';

export const MyReportsPage = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [pagination, setPagination] = useState({ current_page: 1, total_pages: 1, total_records: 0 });

  const fetchReports = async (page = 1) => {
    setLoading(true);
    try {
      const data = await api.reports.getAll({
        role: 'citizen',
        user_id: user?.id,
        search,
        status: statusFilter,
        priority: priorityFilter,
        page,
        limit: 10,
      });
      setReports(data.reports || []);
      setPagination(data.pagination || { current_page: 1, total_pages: 1, total_records: data.reports?.length || 0 });
    } catch (e) {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports(1);
  }, [user, statusFilter, priorityFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchReports(1);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            My Lodged Reports
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            View all official complaints and incidents filed under your citizen profile.
          </p>
        </div>
        <Link
          to="/citizen/report"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-sm transition shrink-0"
        >
          <FilePlus className="w-4 h-4" />
          New Report
        </Link>
      </div>

      {/* Filter / Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-3">
        <form onSubmit={handleSearchSubmit} className="relative flex-1">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            aria-label="Search reports by case ID, address, or description"
            type="text"
            placeholder="Search by Case ID, address, or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs"
          />
        </form>

        <div className="flex items-center gap-2">
          <select
            aria-label="Filter reports by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="all">All Statuses</option>
            <option value="submitted">Submitted</option>
            <option value="under_review">Under Review</option>
            <option value="assigned">Assigned</option>
            <option value="under_investigation">Under Investigation</option>
            <option value="evidence_collected">Evidence Collected</option>
            <option value="in_court">In Court</option>
            <option value="resolved">Resolved</option>
          </select>

          <select
            aria-label="Filter reports by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="all">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
      </div>

      {/* Reports Table / Card View */}
      {loading ? (
        <div className="bg-white p-8 rounded-3xl border border-slate-200">
          <LoadingSkeleton lines={6} />
        </div>
      ) : reports.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No crime reports match your filters"
          description="Try clearing your search filters or file a new incident report."
          actionLabel="Report a Crime"
          onAction={() => window.location.assign('/citizen/report')}
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                  <th className="py-3.5 px-6">Case Reference</th>
                  <th className="py-3.5 px-4">Crime Category</th>
                  <th className="py-3.5 px-4">Incident Date</th>
                  <th className="py-3.5 px-4">Location</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4">Current Status</th>
                  <th className="py-3.5 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {reports.map((rpt) => (
                  <tr key={rpt.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-6 font-mono font-bold text-slate-900">
                      <Link
                        to={`/citizen/reports/${rpt.id}`}
                        className="text-sky-600 hover:underline"
                      >
                        {rpt.reference_number}
                      </Link>
                    </td>
                    <td className="py-4 px-4 font-semibold text-slate-800">
                      {rpt.category_name}
                    </td>
                    <td className="py-4 px-4 text-slate-500 font-medium">
                      {rpt.incident_date}
                    </td>
                    <td className="py-4 px-4 text-slate-600 max-w-xs truncate">
                      {rpt.incident_location}
                    </td>
                    <td className="py-4 px-4">
                      <PriorityBadge priority={rpt.priority} />
                    </td>
                    <td className="py-4 px-4">
                      <StatusBadge status={rpt.status} />
                    </td>
                    <td className="py-4 px-6 text-right">
                      <Link
                        to={`/citizen/reports/${rpt.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-sky-50 hover:text-sky-700 text-slate-700 font-bold transition"
                      >
                        <Eye className="w-3.5 h-3.5" /> Details
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination bar */}
          <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 bg-slate-50/40">
            <span>
              Showing {reports.length} of {pagination.total_records} reports
            </span>
            <div className="flex items-center gap-2">
              <button
                disabled={pagination.current_page <= 1}
                onClick={() => fetchReports(pagination.current_page - 1)}
                className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-100 transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-semibold text-slate-700">
                Page {pagination.current_page} of {pagination.total_pages}
              </span>
              <button
                disabled={pagination.current_page >= pagination.total_pages}
                onClick={() => fetchReports(pagination.current_page + 1)}
                className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-100 transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


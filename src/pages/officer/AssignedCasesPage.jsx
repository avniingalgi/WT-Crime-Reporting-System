import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Briefcase, 
  Search, 
  Filter, 
  Calendar, 
  MapPin, 
  FileSearch, 
  UserCheck, 
  Clock,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';

export const AssignedCasesPage = () => {
  const { user } = useAuth();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  const fetchCases = async () => {
    setLoading(true);
    try {
      const data = await api.reports.getAll({
        role: 'officer',
        user_id: user?.id,
        search,
        status: statusFilter,
        priority: priorityFilter,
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
  }, [user, statusFilter, priorityFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Assigned Investigation Queue
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Active crime dockets assigned to your precinct badge. Update status and log internal notes.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            aria-label="Search assigned cases by case ID, location, or complainant"
            type="text"
            placeholder="Search by Case ID, location, or complainant name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs"
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Filter assigned cases by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="all">All Case Statuses</option>
            <option value="assigned">Assigned</option>
            <option value="under_investigation">Under Investigation</option>
            <option value="evidence_collected">Evidence Collected</option>
            <option value="in_court">In Court</option>
            <option value="resolved">Resolved</option>
          </select>

          <select
            aria-label="Filter assigned cases by priority"
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-sky-500"
          >
            <option value="all">All Priorities</option>
            <option value="urgent">Urgent</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      {/* Case List */}
      {loading ? (
        <div className="bg-white p-8 rounded-3xl border border-slate-200">
          <LoadingSkeleton lines={6} />
        </div>
      ) : cases.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No assigned cases found"
          description="You currently have no investigations assigned matching these filters."
        />
      ) : (
        <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                  <th className="py-3.5 px-6">Case Docket</th>
                  <th className="py-3.5 px-4">Crime Category</th>
                  <th className="py-3.5 px-4">Complainant / Identity</th>
                  <th className="py-3.5 px-4">Location</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Investigation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {cases.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-4 px-6 font-mono font-bold text-slate-900">
                      <Link to={`/officer/cases/${c.id}`} className="text-sky-600 hover:underline">
                        {c.reference_number}
                      </Link>
                    </td>
                    <td className="py-4 px-4 font-semibold text-slate-800">
                      {c.category_name}
                    </td>
                    <td className="py-4 px-4 text-slate-700">
                      {c.is_anonymous ? (
                        <span className="text-slate-400 italic">Anonymous Reporter</span>
                      ) : (
                        c.citizen_name || 'Complainant'
                      )}
                    </td>
                    <td className="py-4 px-4 text-slate-600 max-w-xs truncate">
                      {c.incident_location}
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
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white font-bold transition shadow-sm"
                      >
                        <FileSearch className="w-3.5 h-3.5" /> Manage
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


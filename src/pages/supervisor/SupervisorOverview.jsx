import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Building2, 
  Users, 
  CheckCircle2, 
  ArrowRight, 
  Clock, 
  Shield, 
  Briefcase,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { useToast } from '../../context/ToastContext';

export const SupervisorOverview = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [analytics, setAnalytics] = useState(null);
  const [unassignedReports, setUnassignedReports] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Quick Assign State
  const [assigningId, setAssigningId] = useState(null);

  const fetchOverview = async () => {
    try {
      const [overviewData, unassignedData, officersData] = await Promise.all([
        api.analytics.getOverview('supervisor'),
        api.reports.getAll({ scope: 'available' }),
        api.users.getAll({ role: 'officer' }),
      ]);
      setAnalytics(overviewData);
      setUnassignedReports(unassignedData.reports || []);
      setOfficers(officersData || []);
    } catch (e) {
      // Fallback handled
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const handleQuickAssign = async (reportId, officerId) => {
    if (!officerId) return;
    setAssigningId(reportId);
    try {
      await api.assignments.assign({
        report_id: reportId,
        officer_id: officerId,
      });
      addToast('Case assigned to officer successfully!', 'success');
      fetchOverview();
    } catch (err) {
      addToast(err.message || 'Assignment failed.', 'error');
    } finally {
      setAssigningId(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <LoadingSkeleton lines={4} />
      </div>
    );
  }

  const stats = analytics?.stats || {
    total_station_cases: 6,
    unassigned_reports: 2,
    active_officers: 4,
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Supervisor Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-400/30">
              Station Commander
            </span>
            <span className="text-xs text-slate-400">
              {user?.station_name || 'Central Metropolitan Station'}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white mt-1">
            {user?.full_name || 'Station Supervisor'}
          </h1>
          <p className="text-xs text-slate-300 mt-1">
            Manage station caseload, assign complaints to officers, and supervise investigation outcomes.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            to="/supervisor/cases"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition shrink-0"
          >
            <Briefcase className="w-4 h-4" />
            <span>All Station Cases</span>
          </Link>
          <Link
            to="/supervisor/officers"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition shrink-0 border border-slate-700"
          >
            <Users className="w-4 h-4" />
            <span>Officers ({officers.length})</span>
          </Link>
        </div>
      </div>

      {/* 3 Clean Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500">Total Station Cases</div>
            <div className="text-2xl font-black text-slate-900 mt-1">{stats.total_station_cases}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center">
            <Building2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500">Awaiting Assignment</div>
            <div className="text-2xl font-black text-amber-600 mt-1">
              {unassignedReports.length || stats.unassigned_reports}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500">Station Officers</div>
            <div className="text-2xl font-black text-indigo-600 mt-1">
              {officers.length || stats.active_officers}
            </div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Unassigned Reports Action List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Cases Requiring Officer Assignment</h2>
            <p className="text-[11px] text-slate-400">Assign incoming citizen complaints to available detectives.</p>
          </div>
          <Link
            to="/supervisor/assign"
            className="text-xs font-semibold text-sky-600 hover:underline flex items-center gap-1"
          >
            Assign Portal <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {unassignedReports.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No unassigned cases at this station. All reports have assigned officers.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {unassignedReports.slice(0, 4).map((rpt) => (
              <div
                key={rpt.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-900 text-xs">
                      {rpt.reference_number}
                    </span>
                    <PriorityBadge priority={rpt.priority} />
                    <span className="text-[11px] text-slate-500">• {rpt.category_name}</span>
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">
                    {rpt.incident_location} • Reported on {rpt.incident_date}
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <select
                    aria-label={`Assign ${rpt.reference_number} to an officer`}
                    defaultValue=""
                    disabled={assigningId === rpt.id}
                    onChange={(e) => {
                      if (e.target.value) {
                        handleQuickAssign(rpt.id, e.target.value);
                      }
                    }}
                    className="text-xs px-2.5 py-1.5 rounded-xl border border-slate-300 bg-white font-medium focus:ring-2 focus:ring-sky-500"
                  >
                    <option value="" disabled>
                      {assigningId === rpt.id ? 'Assigning...' : 'Quick Assign Officer...'}
                    </option>
                    {officers.map((off) => (
                      <option key={off.id} value={off.id}>
                        {off.full_name} ({off.badge_number || 'Officer'})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Officers List */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-sm font-bold text-slate-900">Station Officers Roster</h2>
          <Link
            to="/supervisor/officers"
            className="text-xs font-semibold text-sky-600 hover:underline flex items-center gap-1"
          >
            Manage Roster <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {officers.map((off) => (
            <div
              key={off.id}
              className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 flex items-center justify-between text-xs"
            >
              <div>
                <div className="font-bold text-slate-900">{off.full_name}</div>
                <div className="text-[11px] text-slate-500">
                  Badge: <span className="font-mono font-semibold">{off.badge_number || 'CP-4401'}</span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                Active Duty
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

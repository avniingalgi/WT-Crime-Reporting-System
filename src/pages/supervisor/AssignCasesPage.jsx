import React, { useState, useEffect } from 'react';
import { UserCheck, ShieldCheck, Clock, AlertTriangle, ArrowRight } from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { useToast } from '../../context/ToastContext';

export const AssignCasesPage = () => {
  const { addToast } = useToast();
  const [reports, setReports] = useState([]);
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);

  // Assignment selection
  const [selectedReportId, setSelectedReportId] = useState('');
  const [selectedOfficerId, setSelectedOfficerId] = useState('');
  const [deadline, setDeadline] = useState('');
  const [notes, setNotes] = useState('');
  const [assigning, setAssigning] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [repsData, offsData] = await Promise.all([
        api.reports.getAll({ scope: 'available', status: 'submitted' }),
        api.users.getAll({ role: 'officer' }),
      ]);
      setReports(repsData.reports || []);
      setOfficers(offsData || []);
      if (repsData.reports?.length > 0) {
        setSelectedReportId(repsData.reports[0].id.toString());
      }
      if (offsData?.length > 0) {
        setSelectedOfficerId(offsData[0].id.toString());
      }
    } catch (e) {
      // Fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!selectedReportId || !selectedOfficerId) return;

    setAssigning(true);
    try {
      await api.assignments.assign({
        report_id: selectedReportId,
        officer_id: selectedOfficerId,
        deadline_date: deadline,
        notes,
      });
      addToast('Case assigned successfully. Officer queue updated.', 'success');
      setNotes('');
      setDeadline('');
      loadData();
    } catch (err) {
      addToast(err.message || 'Assignment failed.', 'error');
    } finally {
      setAssigning(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <LoadingSkeleton lines={8} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Supervisory Case Assignment Desk
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Designate primary investigating detectives to newly lodged community complaints.
        </p>
      </div>

      {reports.length === 0 ? (
        <EmptyState
          icon={UserCheck}
          title="All reports have been assigned"
          description="There are currently no unassigned crime reports in your precinct triage queue."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Assignment Form */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-md space-y-5">
            <h3 className="font-bold text-slate-900 text-base">New Case Assignment</h3>
            <form onSubmit={handleAssign} className="space-y-4">
              <div>
                <label htmlFor="assignment-report" className="block text-xs font-semibold text-slate-700 mb-1">
                  Target Case Docket
                </label>
                <select
                  id="assignment-report"
                  required
                  value={selectedReportId}
                  onChange={(e) => setSelectedReportId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold focus:ring-2 focus:ring-sky-500"
                >
                  {reports.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.reference_number} — {r.category_name} ({r.priority.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="assignment-officer" className="block text-xs font-semibold text-slate-700 mb-1">
                  Designate Investigating Detective
                </label>
                <select
                  id="assignment-officer"
                  required
                  value={selectedOfficerId}
                  onChange={(e) => setSelectedOfficerId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold focus:ring-2 focus:ring-sky-500"
                >
                  {officers.map((off) => (
                    <option key={off.id} value={off.id}>
                      {off.full_name} ({off.rank || 'Officer'}) • Specialization: {off.specialization || 'General'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="assignment-deadline" className="block text-xs font-semibold text-slate-700 mb-1">
                  Initial Inquiry Deadline
                </label>
                <input
                  id="assignment-deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div>
                <label htmlFor="assignment-notes" className="block text-xs font-semibold text-slate-700 mb-1">
                  Supervisory Directives &amp; Action Notes
                </label>
                <textarea
                  id="assignment-notes"
                  rows={3}
                  placeholder="Directives for assigned detective regarding evidence preservation, witness statements, or surveillance requests..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <button
                type="submit"
                disabled={assigning}
                className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-sm transition disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <UserCheck className="w-4 h-4" />
                {assigning ? 'Dispatching Assignment...' : 'Authorize Assignment'}
              </button>
            </form>
          </div>

          {/* Officers Workload Reference */}
          <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-3xl space-y-4 shadow-xl">
            <h3 className="font-bold text-base">Station Detective Roster</h3>
            <p className="text-xs text-slate-400">Current active investigation workload per officer.</p>

            <div className="space-y-3 pt-2">
              {officers.map((off) => (
                <div
                  key={off.id}
                  className="p-3.5 rounded-2xl bg-slate-800/80 border border-slate-700 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-bold text-white block">{off.full_name}</span>
                    <span className="text-[11px] text-slate-400">
                      {off.rank || 'Officer'} • Badge #{off.badge_number || 'CP-4401'}
                    </span>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-sky-500/10 border border-sky-400/20 text-sky-400 font-bold font-mono text-[11px]">
                    {off.active_cases_count || 1} active
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


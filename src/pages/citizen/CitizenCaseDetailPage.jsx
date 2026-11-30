import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  ShieldCheck, 
  Clock, 
  MapPin, 
  Calendar, 
  Building2, 
  FileText, 
  Download, 
  Printer, 
  UserCheck, 
  AlertCircle,
  EyeOff
} from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';

export const CitizenCaseDetailPage = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDetail = async () => {
      setLoading(true);
      try {
        const res = await api.reports.getById(id);
        setData(res);
      } catch (err) {
        setError(err.message || 'Failed to load case record.');
      } finally {
        setLoading(false);
      }
    };
    loadDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <LoadingSkeleton lines={8} />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="max-w-md mx-auto p-8 rounded-3xl bg-rose-50 border border-rose-200 text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-rose-600 mx-auto" />
        <h3 className="text-lg font-bold text-rose-900">Record Not Accessible</h3>
        <p className="text-xs text-rose-700">{error || 'Unable to retrieve case record.'}</p>
        <Link
          to="/citizen/reports"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
        >
          <ArrowLeft className="w-4 h-4" /> Back to My Reports
        </Link>
      </div>
    );
  }

  const { report, status_history, evidence } = data;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Back Link */}
      <div>
        <Link
          to="/citizen/reports"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition mb-3"
        >
          <ArrowLeft className="w-4 h-4" /> Back to My Reports
        </Link>
      </div>

      {/* Main Docket Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md p-6 sm:p-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
          <div>
            <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">
              Crime Report Docket
            </span>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight font-mono mt-1">
              {report.reference_number}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
                {report.category_name}
              </span>
              <PriorityBadge priority={report.priority} />
              {report.is_anonymous ? (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-900 text-slate-200">
                  <EyeOff className="w-3 h-3" /> Anonymous
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
            <span className="text-xs text-slate-400 font-semibold uppercase">Status</span>
            <StatusBadge status={report.status} />
          </div>
        </div>

        {/* Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-4 border-b border-slate-100 text-xs">
          <div>
            <span className="text-slate-400 font-medium block">Incident Occurrence</span>
            <div className="font-bold text-slate-900 text-sm mt-0.5 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-sky-600 shrink-0" />
              {report.incident_date} {report.incident_time && `at ${report.incident_time}`}
            </div>
          </div>

          <div>
            <span className="text-slate-400 font-medium block">Location</span>
            <div className="font-bold text-slate-900 text-sm mt-0.5 flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-sky-600 shrink-0" />
              <span className="truncate">{report.incident_location}</span>
            </div>
          </div>

          <div>
            <span className="text-slate-400 font-medium block">Handling Precinct</span>
            <div className="font-bold text-slate-900 text-sm mt-0.5 flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-sky-600 shrink-0" />
              <span className="truncate">{report.station_name || 'Central Metropolitan'}</span>
            </div>
          </div>
        </div>

        {/* Assigned Officer (If assigned) */}
        {report.assigned_officer_name && (
          <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 flex items-center justify-between text-xs">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-indigo-600 text-white flex items-center justify-center font-bold">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <span className="text-indigo-950 font-bold block">
                  Assigned Detective: {report.assigned_officer_name}
                </span>
                <span className="text-indigo-700">
                  {report.assigned_officer_rank} • Badge #{report.assigned_officer_badge || 'CP-4401'}
                </span>
              </div>
            </div>
            <span className="text-[11px] font-semibold text-indigo-800 bg-white px-2.5 py-1 rounded-lg border border-indigo-200">
              Active Assignment
            </span>
          </div>
        )}

        {/* Narrative */}
        <div className="space-y-2">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Complainant Incident Narrative
          </h3>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-700 leading-relaxed font-normal whitespace-pre-line">
            {report.description}
          </div>
        </div>

        {/* Resolution Summary (If resolved) */}
        {report.resolution_summary && (
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
            <h4 className="text-xs font-bold text-emerald-900 uppercase tracking-wider">
              Official Resolution Summary
            </h4>
            <p className="text-xs text-emerald-800 leading-relaxed font-medium">
              {report.resolution_summary}
            </p>
          </div>
        )}

        {/* Timeline of Status History */}
        <div className="pt-4 border-t border-slate-100 space-y-4">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
            <Clock className="w-4 h-4 text-sky-600" />
            Verified Case Progression Timeline
          </h3>

          <div className="relative pl-6 space-y-4 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
            {status_history?.map((step, idx) => (
              <div key={idx} className="relative">
                <div className="absolute -left-6 top-1.5 w-4 h-4 rounded-full bg-sky-600 ring-4 ring-white shrink-0 flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                </div>
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-1.5">
                    <StatusBadge status={step.new_status} />
                    <span className="text-[10px] font-mono text-slate-400">{step.created_at}</span>
                  </div>
                  <p className="text-slate-700 font-normal leading-relaxed">
                    {step.public_comment || `Case moved to ${step.new_status}.`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Uploaded Evidence Files */}
        {evidence && evidence.length > 0 && (
          <div className="pt-4 border-t border-slate-100 space-y-3">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Supporting Evidence Logged ({evidence.length})
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {evidence.map((ev) => (
                <div
                  key={ev.id}
                  className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs"
                >
                  <div className="flex items-center gap-2 truncate">
                    <FileText className="w-4 h-4 text-sky-600 shrink-0" />
                    <span className="font-semibold text-slate-800 truncate">{ev.original_file_name}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {(ev.file_size_bytes / 1024).toFixed(0)} KB
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer print action */}
        <div className="pt-6 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <span>Official CrimeGuard public safety digital record.</span>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition"
          >
            <Printer className="w-4 h-4" /> Print Docket
          </button>
        </div>
      </div>
    </div>
  );
};


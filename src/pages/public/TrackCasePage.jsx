import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  Search, 
  ShieldCheck, 
  Calendar, 
  MapPin, 
  Building2, 
  Phone, 
  Clock, 
  CheckCircle2, 
  AlertCircle, 
  Printer, 
  FileText,
  ArrowLeft
} from 'lucide-react';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';

export const TrackCasePage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialRef = searchParams.get('ref') || '';
  const [refInput, setRefInput] = useState(initialRef);
  const [caseData, setCaseData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const performLookup = async (refNumber) => {
    if (!refNumber.trim()) return;
    setLoading(true);
    setError('');
    setCaseData(null);

    try {
      const data = await api.reports.track(refNumber.trim());
      setCaseData(data);
    } catch (err) {
      setError(err.message || 'No case found matching this reference number.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialRef) {
      performLookup(initialRef);
    }
  }, [initialRef]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (refInput.trim()) {
      setSearchParams({ ref: refInput.trim() });
      performLookup(refInput.trim());
    }
  };

  const sampleRefs = ['CR-2026-08192', 'CR-2026-04918', 'CR-2026-01204', 'CR-2026-09331'];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Top Header */}
      <div className="mb-8">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition mb-3"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2.5">
          <ShieldCheck className="w-8 h-8 text-sky-600" />
          Track a Crime Report
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Enter your unique case reference number to retrieve real-time, sanitized investigation status milestones.
        </p>
      </div>

      {/* Search Card */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200/80 shadow-sm mb-8">
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-3.5 w-5 h-5 text-slate-400" />
            <input
              aria-label="Case reference ID"
              type="text"
              placeholder="Case Reference ID (e.g. CR-2026-08192)"
              value={refInput}
              onChange={(e) => setRefInput(e.target.value)}
              className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent text-sm font-medium uppercase tracking-wider"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm shadow-sm transition disabled:opacity-50 shrink-0"
          >
            {loading ? 'Searching...' : 'Track Report'}
          </button>
        </form>

        {/* Quick Demo Reference Pills */}
        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span className="font-semibold text-slate-400">Try demo cases:</span>
          {sampleRefs.map((sRef) => (
            <button
              key={sRef}
              type="button"
              onClick={() => {
                setRefInput(sRef);
                setSearchParams({ ref: sRef });
                performLookup(sRef);
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-sky-50 hover:text-sky-700 font-mono text-[11px] font-semibold transition border border-slate-200"
            >
              {sRef}
            </button>
          ))}
        </div>
      </div>

      {/* Loading Skeleton */}
      {loading && (
        <div className="p-8 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <LoadingSkeleton lines={6} />
        </div>
      )}

      {/* Error state */}
      {error && !loading && (
        <div className="p-6 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
          <div>
            <h4 className="font-bold text-sm">Case Reference Not Found</h4>
            <p className="mt-1 text-xs text-rose-700">{error}</p>
            <p className="mt-2 text-xs text-rose-600">
              Please double check that you entered the full prefix (e.g. <span className="font-mono font-bold">CR-2026-XXXXX</span>).
            </p>
          </div>
        </div>
      )}

      {/* Results View */}
      {caseData && !loading && (
        <div className="space-y-6">
          {/* Summary Card */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-100 gap-4">
              <div>
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest font-mono">
                  Official Case Record
                </span>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight font-mono mt-1">
                  {caseData.reference_number}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
                    {caseData.category}
                  </span>
                  <PriorityBadge priority={caseData.priority} />
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2">
                <span className="text-xs text-slate-400 font-semibold uppercase">Current Status</span>
                <StatusBadge status={caseData.current_status} />
              </div>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-6 border-b border-slate-100 text-xs">
              <div className="flex items-start gap-3">
                <Calendar className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 font-medium">Incident Date</span>
                  <div className="font-bold text-slate-900 text-sm mt-0.5">{caseData.incident_date}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Building2 className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 font-medium">Jurisdictional Precinct</span>
                  <div className="font-bold text-slate-900 text-sm mt-0.5">{caseData.station_name}</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <span className="text-slate-400 font-medium">Station Contact</span>
                  <div className="font-bold text-slate-900 text-sm mt-0.5">{caseData.station_phone}</div>
                </div>
              </div>
            </div>

            {/* Status Progression Timeline */}
            <div className="pt-6">
              <h3 className="text-base font-bold text-slate-900 mb-6 flex items-center gap-2">
                <Clock className="w-5 h-5 text-sky-600" />
                Case Progression History
              </h3>

              <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                {caseData.timeline.map((step, idx) => (
                  <div key={idx} className="relative group">
                    {/* Timeline dot */}
                    <div className="absolute -left-6 top-1.5 w-4 h-4 rounded-full bg-sky-600 ring-4 ring-white shrink-0 flex items-center justify-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-white" />
                    </div>

                    <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 mb-2">
                        <StatusBadge status={step.new_status} />
                        <span className="text-[11px] font-mono text-slate-400 font-medium">
                          {step.created_at}
                        </span>
                      </div>
                      <p className="text-sm text-slate-700 leading-relaxed font-normal">
                        {step.public_comment}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Disclaimer & Actions */}
            <div className="mt-8 pt-6 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
              <p>
                Confidential officer internal notes and witness identities are withheld from public view pursuant to law enforcement privacy standards.
              </p>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold transition shrink-0"
              >
                <Printer className="w-4 h-4" /> Print Record
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


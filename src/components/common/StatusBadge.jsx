import React from 'react';
import { 
  Clock, 
  Search, 
  UserCheck, 
  FileSearch, 
  Fingerprint, 
  Scale, 
  CheckCircle2, 
  XCircle 
} from 'lucide-react';

export const StatusBadge = ({ status }) => {
  const normalized = (status || '').toLowerCase().trim();

  const configs = {
    submitted: {
      label: 'Submitted',
      bg: 'bg-sky-50 text-sky-700 border-sky-200',
      dot: 'bg-sky-500',
      icon: Clock,
    },
    under_review: {
      label: 'Under Review',
      bg: 'bg-amber-50 text-amber-700 border-amber-200',
      dot: 'bg-amber-500',
      icon: Search,
    },
    assigned: {
      label: 'Officer Assigned',
      bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      dot: 'bg-indigo-500',
      icon: UserCheck,
    },
    under_investigation: {
      label: 'In Investigation',
      bg: 'bg-purple-50 text-purple-700 border-purple-200',
      dot: 'bg-purple-500',
      icon: FileSearch,
    },
    evidence_collected: {
      label: 'Evidence Logged',
      bg: 'bg-cyan-50 text-cyan-700 border-cyan-200',
      dot: 'bg-cyan-500',
      icon: Fingerprint,
    },
    in_court: {
      label: 'Judicial / Court',
      bg: 'bg-orange-50 text-orange-700 border-orange-200',
      dot: 'bg-orange-500',
      icon: Scale,
    },
    resolved: {
      label: 'Case Resolved',
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      dot: 'bg-emerald-500',
      icon: CheckCircle2,
    },
    dismissed: {
      label: 'Dismissed',
      bg: 'bg-slate-100 text-slate-700 border-slate-300',
      dot: 'bg-slate-400',
      icon: XCircle,
    },
  };

  const current = configs[normalized] || {
    label: normalized.replace(/_/g, ' ') || 'Unknown',
    bg: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-400',
    icon: Clock,
  };

  const Icon = current.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${current.bg} shadow-sm transition-colors`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${current.dot} animate-pulse`} />
      <Icon className="w-3.5 h-3.5 shrink-0 opacity-80" />
      <span>{current.label}</span>
    </span>
  );
};


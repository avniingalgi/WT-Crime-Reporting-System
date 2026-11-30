import React from 'react';
import { AlertCircle, ArrowUp, ArrowDown, Minus } from 'lucide-react';

export const PriorityBadge = ({ priority }) => {
  const p = (priority || 'medium').toLowerCase();

  const configs = {
    urgent: {
      label: 'Urgent',
      bg: 'bg-rose-50 text-rose-700 border-rose-300 font-bold',
      icon: AlertCircle,
    },
    high: {
      label: 'High',
      bg: 'bg-amber-50 text-amber-800 border-amber-300',
      icon: ArrowUp,
    },
    medium: {
      label: 'Medium',
      bg: 'bg-blue-50 text-blue-700 border-blue-200',
      icon: Minus,
    },
    low: {
      label: 'Low',
      bg: 'bg-slate-50 text-slate-600 border-slate-200',
      icon: ArrowDown,
    },
  };

  const current = configs[p] || configs.medium;
  const Icon = current.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] uppercase tracking-wider font-semibold border ${current.bg}`}
    >
      <Icon className="w-3 h-3" />
      {current.label}
    </span>
  );
};


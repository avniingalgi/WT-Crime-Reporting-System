import React, { useState, useEffect } from 'react';
import { Users, Shield, Phone, Mail, Award, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';

export const StationOfficersPage = () => {
  const [officers, setOfficers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOfficers = async () => {
      setLoading(true);
      try {
        const data = await api.users.getAll({ role: 'officer' });
        setOfficers(data || []);
      } catch (e) {
        // Fallback
      } finally {
        setLoading(false);
      }
    };
    fetchOfficers();
  }, []);

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Station Officer Roster
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Active law enforcement personnel and designated detectives attached to this precinct.
        </p>
      </div>

      {loading ? (
        <LoadingSkeleton lines={6} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {officers.map((off) => (
            <div
              key={off.id}
              className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4 hover:shadow-md transition"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                  Badge #{off.badge_number || 'CP-4401'}
                </span>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Active Duty
                </span>
              </div>

              <div>
                <h3 className="font-bold text-base text-slate-900">{off.full_name}</h3>
                <p className="text-xs text-slate-500">{off.rank || 'Investigating Officer'}</p>
              </div>

              <div className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-sky-600 shrink-0" />
                  <span className="truncate">{off.specialization || 'General Crimes'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-sky-600 shrink-0" />
                  <span className="truncate">{off.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-sky-600 shrink-0" />
                  <span>{off.phone || '+1 (555) 019-2004'}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-medium">Active Caseload:</span>
                <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg">
                  {off.active_cases_count || 1} Cases
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};


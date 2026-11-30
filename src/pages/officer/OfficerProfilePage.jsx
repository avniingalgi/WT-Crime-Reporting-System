import React from 'react';
import { Shield, User, Mail, Phone, Building2, Award } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const OfficerProfilePage = () => {
  const { user } = useAuth();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Police Officer Profile
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Official departmental credentials, station jurisdiction, and rank verification.
        </p>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-6">
        <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-200 flex items-center justify-center text-indigo-700 font-bold text-2xl">
            {user?.full_name?.charAt(0) || 'R'}
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">{user?.full_name || 'Inspector Rajesh Sharma'}</h2>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                Badge #{user?.badge_number || 'CP-4401'}
              </span>
              <span className="text-xs text-slate-500">{user?.rank || 'Senior Inspector'}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
            <span className="text-slate-400 font-medium">Assigned Precinct</span>
            <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-sky-600" />
              {user?.station_name || 'Central Metropolitan Station'}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
            <span className="text-slate-400 font-medium">Area of Specialization</span>
            <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <Award className="w-4 h-4 text-sky-600" />
              {user?.specialization || 'Cyber Fraud & Economic Offenses'}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
            <span className="text-slate-400 font-medium">Official Dispatch Email</span>
            <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <Mail className="w-4 h-4 text-sky-600" />
              {user?.email || 'officer.sharma@crimeguard.org'}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
            <span className="text-slate-400 font-medium">Duty Desk Contact</span>
            <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <Phone className="w-4 h-4 text-sky-600" />
              {user?.phone || '+1 (555) 019-2004'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};


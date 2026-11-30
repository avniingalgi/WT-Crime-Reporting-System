import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, 
  FileText, 
  Search, 
  ArrowRight, 
  UserCheck,
  Briefcase,
  Shield
} from 'lucide-react';

export const LandingPage = () => {
  const [trackRef, setTrackRef] = useState('');
  const navigate = useNavigate();

  const handleTrackSubmit = (e) => {
    e.preventDefault();
    if (trackRef.trim()) {
      navigate(`/track?ref=${encodeURIComponent(trackRef.trim())}`);
    }
  };

  return (
    <div className="space-y-16 pb-16">
      {/* 1. MINIMAL HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-16 lg:pt-16 lg:pb-20 bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white">
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/10 border border-sky-400/20 text-sky-400 text-xs font-semibold">
            <ShieldCheck className="w-4 h-4" /> Online Crime Reporting System
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white leading-tight">
            Report Safely. Track Transparently. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-cyan-300 to-teal-400">
              Build Safer Communities.
            </span>
          </h1>

          <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
            A secure web portal for citizens to lodge incident complaints and monitor police investigation milestones in real time.
          </p>

          {/* Primary Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              to="/report"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm shadow-lg shadow-sky-500/20 transition"
            >
              <FileText className="w-4 h-4" />
              <span>Report a Crime</span>
            </Link>
            <Link
              to="/track"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-sm border border-slate-700 transition"
            >
              <Search className="w-4 h-4 text-sky-400" />
              <span>Track a Report</span>
            </Link>
          </div>

          {/* Minimal Quick Track Box */}
          <div className="pt-4 max-w-md mx-auto">
            <form
              onSubmit={handleTrackSubmit}
              className="flex items-center bg-slate-800/90 p-1.5 rounded-2xl border border-slate-700 shadow-lg"
            >
              <Search className="w-4 h-4 text-slate-400 ml-3 shrink-0" />
              <input
                aria-label="Enter a case reference ID to track"
                type="text"
                placeholder="Lookup Case ID (e.g. CR-2026-08192)"
                value={trackRef}
                onChange={(e) => setTrackRef(e.target.value)}
                className="w-full bg-transparent border-none text-xs text-white placeholder-slate-400 px-3 py-1.5 focus:outline-none font-mono"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold rounded-xl transition shrink-0"
              >
                Track
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* 2. HOW IT WORKS (3 SIMPLE STEPS) */}
      <section id="how-it-works" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-20">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            How It Works
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Three simple steps from filing to resolution.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm text-center space-y-3">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-black text-base mx-auto border border-sky-100">
              1
            </div>
            <h3 className="text-base font-bold text-slate-900">File a Report</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Submit incident details, location, and optional evidence. Anonymous reporting is supported.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm text-center space-y-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-base mx-auto border border-indigo-100">
              2
            </div>
            <h3 className="text-base font-bold text-slate-900">Get Reference ID</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Receive a unique Case Reference ID instantly to track progress without revealing identity.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm text-center space-y-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-black text-base mx-auto border border-emerald-100">
              3
            </div>
            <h3 className="text-base font-bold text-slate-900">Track Investigation</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Monitor updates as station supervisors assign officers and cases proceed to resolution.
            </p>
          </div>
        </div>
      </section>

      {/* 3. THE 3 ROLES */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">
            System Participants
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Built specifically for citizens, investigating officers, and precinct supervisors.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center mb-3">
              <UserCheck className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Citizen</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              File incident reports, upload evidence, view filing history, and track status anytime.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
              <Briefcase className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Police Officer</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Review assigned investigations, record confidential case notes, and update statuses.
            </p>
          </div>

          <div className="p-6 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-2">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center mb-3">
              <Shield className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-slate-900">Station Supervisor</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Oversee station caseload, review unassigned reports, and designate cases to officers.
            </p>
          </div>
        </div>
      </section>

      {/* 4. MINIMAL CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="p-8 rounded-3xl bg-slate-900 text-white space-y-4">
          <h2 className="text-2xl font-bold tracking-tight">
            Need to lodge an incident report?
          </h2>
          <p className="text-xs text-slate-300 max-w-md mx-auto">
            Reports are routed to the nearest precinct supervisor for verification and assignment.
          </p>
          <div className="pt-2">
            <Link
              to="/report"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition shadow-sm"
            >
              <span>Lodge Report Now</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

import React from 'react';
import { HelpCircle, FileText, Lock, PhoneCall, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

export const CitizenHelpPage = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Citizen Help &amp; Support Guide
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Everything you need to know about filing, tracking, and understanding crime report stages.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">What are the 7 Investigation Stages?</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            1. <strong>Submitted:</strong> Received in precinct registry.<br/>
            2. <strong>Under Review:</strong> Supervisor evaluating prima facie validity.<br/>
            3. <strong>Assigned:</strong> Designated investigating detective.<br/>
            4. <strong>Under Investigation:</strong> Field inquiries &amp; statements active.<br/>
            5. <strong>Evidence Collected:</strong> Forensics, logs, CCTV secured.<br/>
            6. <strong>In Court:</strong> Chargesheet submitted to judiciary.<br/>
            7. <strong>Resolved:</strong> Concluded or closed with summary.
          </p>
        </div>

        <div className="p-6 bg-white rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-slate-900 text-base">How Is My Anonymity Guaranteed?</h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            When you select anonymous filing, the system writes a NULL identifier to the database record. Neither officers nor suspects can query who filed the tip. You must preserve your Reference Number to track milestones.
          </p>
        </div>
      </div>

      <div className="p-6 rounded-3xl bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-bold">Need Jurisdictional Help?</h3>
          <p className="text-xs text-slate-300">Contact our 24/7 non-emergency precinct liaison desk.</p>
        </div>
        <Link
          to="/contact"
          className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs transition"
        >
          View Precinct Directory
        </Link>
      </div>
    </div>
  );
};


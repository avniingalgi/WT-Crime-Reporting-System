import React from 'react';
import { Link } from 'react-router-dom';
import { 
  FilePlus, 
  Key, 
  Search, 
  ShieldCheck, 
  Lock, 
  FileText, 
  CheckCircle, 
  Clock, 
  Users, 
  HelpCircle,
  ArrowRight
} from 'lucide-react';

export const HowItWorksPage = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-bold text-sky-600 tracking-wider uppercase">
          Reporting Protocol &amp; Legal Framework
        </span>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">
          How CrimeGuard Works
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          CrimeGuard transforms traditional paper-based complaint lodgment into a structured, cryptographic, and verifiable digital workflow.
        </p>
      </div>

      {/* Workflow Steps */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm relative space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold text-xl border border-sky-100">
            01
          </div>
          <h3 className="text-xl font-bold text-slate-900">Incident Lodgment</h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            The citizen details what transpired, where, when, and any known suspect markers. Digital files (photos, video footage, transaction statements) are uploaded and checksummed.
          </p>
          <div className="pt-2 text-xs text-sky-700 font-semibold flex items-center gap-1.5">
            <Lock className="w-4 h-4" /> Anonymous mode available
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm relative space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-xl border border-indigo-100">
            02
          </div>
          <h3 className="text-xl font-bold text-slate-900">Precinct Assignment</h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Station supervisors review newly filed complaints, evaluate evidence sufficiency, and designate an investigating officer matching the required crime specialization.
          </p>
          <div className="pt-2 text-xs text-indigo-700 font-semibold flex items-center gap-1.5">
            <Users className="w-4 h-4" /> Station-scoped oversight
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm relative space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-xl border border-emerald-100">
            03
          </div>
          <h3 className="text-xl font-bold text-slate-900">Investigation &amp; Resolution</h3>
          <p className="text-sm text-slate-600 leading-relaxed">
            Officers log investigative tasks, internal findings, and publish milestone updates back to the citizen until final disposition (charge-sheet or closure).
          </p>
          <div className="pt-2 text-xs text-emerald-700 font-semibold flex items-center gap-1.5">
            <CheckCircle className="w-4 h-4" /> Full status history audit
          </div>
        </div>
      </div>

      {/* Deep-dive sections */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 space-y-4">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-sky-600" />
            Citizen Rights &amp; Privacy
          </h3>
          <ul className="space-y-3 text-sm text-slate-600">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 mt-2 shrink-0" />
              <span>Right to lodge tips anonymously without revealing personal identifiers.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 mt-2 shrink-0" />
              <span>Right to regular, uninhibited status updates via official case reference codes.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 mt-2 shrink-0" />
              <span>Zero commercial monetization or third-party sharing of reported crime data.</span>
            </li>
          </ul>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-200 space-y-4">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-5 h-5 text-sky-600" />
            Evidence Requirements
          </h3>
          <ul className="space-y-3 text-sm text-slate-600">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 mt-2 shrink-0" />
              <span>Images: JPG, PNG, WEBP of physical damages, entry points, or suspect items.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 mt-2 shrink-0" />
              <span>Documents: PDF bank statements, email headers, screenshots, invoices.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-500 mt-2 shrink-0" />
              <span>Max size per upload: 20MB. Encrypted and held in non-executable storage.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* CTA Box */}
      <div className="p-8 rounded-3xl bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-6">
        <div>
          <h3 className="text-xl font-bold">Have an incident to document?</h3>
          <p className="text-sm text-slate-400 mt-1">Our reporting wizard guides you through each detail in under 3 minutes.</p>
        </div>
        <Link
          to="/report"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm transition shrink-0"
        >
          Begin Report <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};


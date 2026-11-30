import React from 'react';
import { 
  ShieldAlert, 
  AlertTriangle, 
  Lock, 
  PhoneCall, 
  Smartphone, 
  Eye, 
  CheckCircle2, 
  XCircle,
  HelpCircle
} from 'lucide-react';

export const SafetyGuidelinesPage = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-bold text-rose-600 tracking-wider uppercase">
          Public Safety &amp; Emergency Protocols
        </span>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">
          Safety Guidelines &amp; Directives
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Essential protocols to determine when to utilize digital reporting versus requesting immediate emergency police dispatch.
        </p>
      </div>

      {/* Emergency vs Non-Emergency Triage Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Urgent Emergency Call */}
        <div className="p-8 rounded-3xl bg-rose-50 border border-rose-200 space-y-4">
          <div className="flex items-center gap-3 text-rose-700 font-extrabold text-lg">
            <AlertTriangle className="w-6 h-6 text-rose-600 shrink-0" />
            <span>Call 911 / 112 Immediately If:</span>
          </div>
          <ul className="space-y-3 text-sm text-rose-900">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-rose-600 mt-1 shrink-0" />
              <span>A crime is currently in progress or suspect is on the premises.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-rose-600 mt-1 shrink-0" />
              <span>Someone is injured, bleeding, threatened with weapons, or in imminent physical danger.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-rose-600 mt-1 shrink-0" />
              <span>Active house break-in, physical assault, or armed robbery.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-rose-600 mt-1 shrink-0" />
              <span>Disappearance of a minor child or person requiring immediate medical attention.</span>
            </li>
          </ul>
        </div>

        {/* Suitable for CrimeGuard */}
        <div className="p-8 rounded-3xl bg-sky-50 border border-sky-200 space-y-4">
          <div className="flex items-center gap-3 text-sky-900 font-extrabold text-lg">
            <ShieldAlert className="w-6 h-6 text-sky-600 shrink-0" />
            <span>Use CrimeGuard Online For:</span>
          </div>
          <ul className="space-y-3 text-sm text-sky-950">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-sky-600 mt-1 shrink-0" />
              <span>Crimes that have already occurred and suspects are no longer at the scene.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-sky-600 mt-1 shrink-0" />
              <span>Online financial fraud, phishing scams, email extortion, or unauthorized card charges.</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-sky-600 mt-1 shrink-0" />
              <span>Property theft discovered after the fact (stolen bikes, laptops, car break-ins).</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-sky-600 mt-1 shrink-0" />
              <span>Public facility vandalism, graffiti, or non-urgent neighborhood suspicious activity tips.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Cyber Security Directives */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-slate-900 text-sky-400">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">Cyber Crime Defense Checklist</h2>
            <p className="text-xs text-slate-500">Protect yourself from identity theft and unauthorized banking transfers.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm text-slate-600">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <h4 className="font-bold text-slate-900 mb-1">Never Disclose One-Time Passwords (OTPs)</h4>
            <p className="text-xs leading-relaxed">
              Banks, law enforcement, and government portals will never solicit an SMS OTP or remote-access PIN over the phone.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <h4 className="font-bold text-slate-900 mb-1">Preserve Unedited Digital Evidence</h4>
            <p className="text-xs leading-relaxed">
              Do not delete suspicious SMS messages, phishing emails, or WhatsApp chats. Export raw email headers for forensic verification.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <h4 className="font-bold text-slate-900 mb-1">Freeze Compromised Accounts Promptly</h4>
            <p className="text-xs leading-relaxed">
              Contact your financial institution's 24/7 fraud hotline within the first 2 hours of an unauthorized wire to maximize asset recovery.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
            <h4 className="font-bold text-slate-900 mb-1">Enable Hardware / App Two-Factor Auth</h4>
            <p className="text-xs leading-relaxed">
              Replace SMS authentication with authenticator apps (TOTP) or hardware security keys to prevent SIM-swapping attacks.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};


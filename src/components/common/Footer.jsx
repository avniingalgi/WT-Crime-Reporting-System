import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, PhoneCall, Mail, MapPin, ExternalLink, AlertTriangle } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-950 text-slate-300 border-t border-slate-900 mt-auto">
      {/* Disclaimer Banner */}
      <div className="bg-slate-900/60 border-b border-slate-800/80 py-4 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2 text-amber-400 font-semibold">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>Academic &amp; Demonstration Project Notice</span>
          </div>
          <p className="text-center sm:text-right text-slate-400">
            CrimeGuard is an educational Web Technology project and not an active emergency dispatch portal. For immediate life-safety emergencies, call 911 or your local police immediately.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          {/* Brand Info */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-sky-700 flex items-center justify-center text-white shadow-lg shadow-sky-900/30">
                <ShieldCheck className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-black text-white tracking-tight">
                Crime<span className="text-sky-400">Guard</span>
              </span>
            </Link>
            <p className="mt-4 text-sm text-slate-400 leading-relaxed max-w-sm">
              “Report Safely. Track Transparently. Build Safer Communities.”
              A responsive, role-based public safety platform bridging community reporting and professional case management.
            </p>
            <div className="mt-6 flex flex-col gap-2 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-sky-400 shrink-0" />
                <span>Central Division HQ, 100 Government Plaza, Metropolis</span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-sky-400 shrink-0" />
                <span>Non-Emergency Helpline: +1 (555) 019-4000</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-sky-400 shrink-0" />
                <span>support@crimeguard.demo</span>
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Navigation</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/" className="hover:text-white transition">Home</Link>
              </li>
              <li>
                <Link to="/track" className="hover:text-white transition">Track a Case</Link>
              </li>
              <li>
                <Link to="/safety-guidelines" className="hover:text-white transition">Safety Guidelines</Link>
              </li>
              <li>
                <Link to="/report" className="hover:text-white transition text-sky-400 font-medium">File a Report</Link>
              </li>
            </ul>
          </div>

          {/* Portals */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Role Portals</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link to="/login" className="hover:text-white transition">Citizen Portal</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition">Investigating Officer</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition">Station Supervisor</Link>
              </li>
              <li>
                <a href="/setup.php" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-white transition flex items-center gap-1">
                  Database Setup Wizard <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Emergency & Categories */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-4">Emergency Support</h4>
            <div className="p-3 bg-slate-900 rounded-xl border border-slate-800 text-xs space-y-2">
              <div className="flex justify-between items-center text-rose-400 font-bold">
                <span>Police Emergency</span>
                <span className="text-sm">911 / 112</span>
              </div>
              <div className="flex justify-between items-center text-sky-400 font-semibold">
                <span>Cyber Helpline</span>
                <span>1930 / 1-800</span>
              </div>
              <div className="flex justify-between items-center text-amber-400 font-semibold">
                <span>Women Safety</span>
                <span>1091 / 24x7</span>
              </div>
            </div>
            <p className="mt-3 text-[11px] text-slate-500">
              For active threats or armed violence, never file online. Call emergency services immediately.
            </p>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} CrimeGuard Public Safety Systems. Developed for Web Technology Project.</p>
          <div className="flex items-center gap-4">
            <span className="hover:text-slate-400 cursor-pointer">Privacy Policy</span>
            <span>•</span>
            <span className="hover:text-slate-400 cursor-pointer">Terms of Service</span>
            <span>•</span>
            <span className="hover:text-slate-400 cursor-pointer">Security Standards</span>
          </div>
        </div>
      </div>
    </footer>
  );
};


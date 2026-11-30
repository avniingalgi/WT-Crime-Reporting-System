import React from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { 
  ShieldCheck, 
  Home, 
  FilePlus2, 
  Files, 
  Search, 
  Briefcase, 
  CheckSquare, 
  Users, 
  LogOut, 
  Shield,
  UserCheck
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Sidebar = ({ isOpen, setIsOpen }) => {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();

  // Role-specific navigation items: 1 focused page for Citizen and Officer; Supervisor kept as-is
  const citizenLinks = [
    { label: 'Citizen Portal', to: '/citizen', icon: Home, end: true },
  ];

  const officerLinks = [
    { label: 'Officer Caseload', to: '/officer', icon: Briefcase, end: true },
  ];

  const supervisorLinks = [
    { label: 'Overview', to: '/supervisor', icon: Home, end: true },
    { label: 'Station Cases', to: '/supervisor/cases', icon: Files },
    { label: 'Assign Officers', to: '/supervisor/assign', icon: Users },
    { label: 'Officer Roster', to: '/supervisor/officers', icon: Shield },
  ];

  let links = citizenLinks;
  if (role === 'officer') links = officerLinks;
  else if (role === 'supervisor') links = supervisorLinks;

  const getRoleBadge = () => {
    switch (role) {
      case 'supervisor': return { label: 'Station Supervisor', bg: 'bg-amber-500/10 text-amber-400 border-amber-500/20' };
      case 'officer': return { label: 'Police Officer', bg: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' };
      default: return { label: 'Citizen', bg: 'bg-sky-500/10 text-sky-400 border-sky-500/20' };
    }
  };

  const badge = getRoleBadge();

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm lg:hidden"
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-slate-900 text-slate-300 flex flex-col border-r border-slate-800 transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 px-6 flex items-center justify-between border-b border-slate-800/80">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-500 flex items-center justify-center text-slate-950 font-black shadow-md shadow-sky-500/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-base font-bold text-white tracking-tight">
                Crime<span className="text-sky-400">Guard</span>
              </span>
            </div>
          </Link>
        </div>

        {/* Current User Badge */}
        <div className="px-5 py-4 border-b border-slate-800/60 bg-slate-950/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-sky-400 font-bold shrink-0 text-sm">
              {user?.full_name?.charAt(0) || 'U'}
            </div>
            <div className="overflow-hidden">
              <div className="text-sm font-semibold text-white truncate">
                {user?.full_name || 'Logged User'}
              </div>
              <span className={`inline-block px-2 py-0.5 mt-0.5 rounded-full text-[10px] font-bold border ${badge.bg}`}>
                {badge.label}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">
            Navigation
          </div>
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setIsOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition ${
                    isActive
                      ? 'bg-sky-500 text-slate-950 font-bold shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Bottom Sign Out */}
        <div className="p-3 border-t border-slate-800">
          <button
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 transition"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
};

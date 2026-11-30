import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft, LogIn, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const AccessDeniedPage = () => {
  const { user, role, switchDemoRole } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-[calc(100vh-16rem)] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md text-center space-y-6">
        <div className="w-16 h-16 rounded-3xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto shadow-sm">
          <ShieldAlert className="w-8 h-8" />
        </div>

        <div>
          <span className="text-xs font-mono font-bold text-rose-600 uppercase tracking-widest">
            Error 403 • Unauthorized Action
          </span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
            Access Restricted
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            You do not possess the required departmental permissions to view this resource. Your current role is{' '}
            <span className="font-bold text-slate-900 uppercase">[{role || 'Guest'}]</span>.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm text-left space-y-2">
          <span className="text-xs font-bold text-slate-700 block">Try switching role for demonstration:</span>
          <div className="grid grid-cols-2 gap-2 text-xs">
            <button
              onClick={() => {
                switchDemoRole('admin');
                navigate('/admin');
              }}
              className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 font-semibold text-slate-800 text-center"
            >
              Switch to Admin
            </button>
            <button
              onClick={() => {
                switchDemoRole('supervisor');
                navigate('/supervisor');
              }}
              className="p-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 font-semibold text-slate-800 text-center"
            >
              Switch to Supervisor
            </button>
          </div>
        </div>

        <div className="flex items-center justify-center gap-3">
          <Link
            to="/"
            className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition inline-flex items-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" /> Go to Home
          </Link>
          <Link
            to="/login"
            className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs transition inline-flex items-center gap-1.5"
          >
            <LogIn className="w-4 h-4" /> Sign In as Different User
          </Link>
        </div>
      </div>
    </div>
  );
};


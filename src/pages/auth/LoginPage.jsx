import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  ShieldCheck, 
  Lock, 
  Mail, 
  Eye, 
  EyeOff, 
  LogIn, 
  UserCheck,
  Shield,
  Briefcase,
  KeyRound
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const LoginPage = () => {
  const [selectedRole, setSelectedRole] = useState('citizen');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || new URLSearchParams(location.search).get('redirect');
  const noticeMessage = location.state?.message;

  const roleCredentials = {
    citizen: {
      label: 'Citizen',
      email: 'john.citizen@email.com',
      password: 'Password@123',
      portalPath: '/citizen',
      desc: 'Sign in to file an incident report and track status.'
    },
    officer: {
      label: 'Police Officer',
      email: 'officer.sharma@police.gov',
      password: 'Password@123',
      portalPath: '/officer',
      desc: 'Sign in to investigate assigned station cases.'
    },
    supervisor: {
      label: 'Station Supervisor',
      email: 'supervisor.raj@police.gov',
      password: 'Password@123',
      portalPath: '/supervisor',
      desc: 'Sign in to oversee precinct cases and assign officers.'
    }
  };

  const handleRoleSelect = (roleKey) => {
    setSelectedRole(roleKey);
    // Fill credentials into inputs so user can review and click Sign In
    setEmail(roleCredentials[roleKey].email);
    setPassword(roleCredentials[roleKey].password);
  };

  const handleRedirect = (userRole) => {
    if (from && from !== '/login') {
      navigate(from, { replace: true });
      return;
    }
    switch (userRole) {
      case 'supervisor': navigate('/supervisor', { replace: true }); break;
      case 'officer': navigate('/officer', { replace: true }); break;
      default: navigate('/citizen', { replace: true }); break;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const loggedInUser = await login(email.trim(), password);
      handleRedirect(loggedInUser.role);
    } catch (err) {
      // Toast handles error in context
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-14rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-sky-600 flex items-center justify-center text-white mx-auto shadow-md shadow-sky-600/20">
            <ShieldCheck className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Sign In to CrimeGuard
          </h1>
          <p className="text-xs text-slate-500">
            Every user must authenticate with their account to access their portal.
          </p>
        </div>

        {/* Notice if redirected from protected action */}
        {noticeMessage && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-center gap-2.5 font-medium shadow-sm animate-fade-in">
            <Lock className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{noticeMessage}</span>
          </div>
        )}

        {/* Role Selection Tabs */}
        <div className="space-y-1.5">
          <p className="block text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Select Your Role
          </p>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => handleRoleSelect('citizen')}
              className={`p-2.5 rounded-xl border text-center transition font-semibold flex flex-col items-center gap-1 text-xs ${
                selectedRole === 'citizen'
                  ? 'bg-sky-50 border-sky-400 text-sky-900 shadow-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <UserCheck className={`w-4 h-4 ${selectedRole === 'citizen' ? 'text-sky-600' : 'text-slate-400'}`} />
              <span className="text-[11px]">Citizen</span>
            </button>

            <button
              type="button"
              onClick={() => handleRoleSelect('officer')}
              className={`p-2.5 rounded-xl border text-center transition font-semibold flex flex-col items-center gap-1 text-xs ${
                selectedRole === 'officer'
                  ? 'bg-indigo-50 border-indigo-400 text-indigo-900 shadow-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Briefcase className={`w-4 h-4 ${selectedRole === 'officer' ? 'text-indigo-600' : 'text-slate-400'}`} />
              <span className="text-[11px]">Officer</span>
            </button>

            <button
              type="button"
              onClick={() => handleRoleSelect('supervisor')}
              className={`p-2.5 rounded-xl border text-center transition font-semibold flex flex-col items-center gap-1 text-xs ${
                selectedRole === 'supervisor'
                  ? 'bg-amber-50 border-amber-400 text-amber-900 shadow-sm'
                  : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Shield className={`w-4 h-4 ${selectedRole === 'supervisor' ? 'text-amber-600' : 'text-slate-400'}`} />
              <span className="text-[11px]">Supervisor</span>
            </button>
          </div>
          <p className="text-[11px] text-slate-500 pt-0.5">
            {roleCredentials[selectedRole].desc}
          </p>
        </div>

        {/* Sign In Form */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700">
                  Email Address
                </label>
                <button
                  type="button"
                  onClick={() => handleRoleSelect(selectedRole)}
                  className="text-[10px] text-sky-600 hover:underline flex items-center gap-1"
                >
                  <KeyRound className="w-3 h-3" />
                  <span>Fill {roleCredentials[selectedRole].label} Demo</span>
                </button>
              </div>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  id="login-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={`e.g. ${roleCredentials[selectedRole].email}`}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-medium text-sky-600 hover:underline"
                >
                  Forgot?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-md transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>{loading ? 'Authenticating...' : `Sign In as ${roleCredentials[selectedRole].label}`}</span>
            </button>
          </form>

          {selectedRole === 'citizen' && (
            <div className="mt-5 pt-4 border-t border-slate-100 text-center text-xs text-slate-500">
              New citizen without an account?{' '}
              <Link to="/register" className="font-bold text-sky-600 hover:underline">
                Register to Report a Crime
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Settings, Database, RefreshCw, CheckCircle2, AlertTriangle, ExternalLink, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export const SystemSettingsPage = () => {
  const { isLiveBackend, refreshHealth } = useAuth();
  const { addToast } = useToast();

  const [testing, setTesting] = useState(false);
  const [appName, setAppName] = useState('CrimeGuard');
  const [emergencyPhone, setEmergencyPhone] = useState('911 / 112');
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  const handleTestBackend = async () => {
    setTesting(true);
    const live = await refreshHealth();
    setTesting(false);
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    addToast('System application configuration saved.', 'success');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <Settings className="w-6 h-6 text-sky-600" />
          System Parameters &amp; Database Diagnostics
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Configure application parameters, view PHP REST API connectivity, and run database tools.
        </p>
      </div>

      {/* Backend Connectivity Status Box */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-md space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-2xl ${isLiveBackend ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
              <Database className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">PHP REST API &amp; MySQL Status</h3>
              <div className="flex items-center gap-2 mt-0.5">
                <span className={`w-2 h-2 rounded-full ${isLiveBackend ? 'bg-emerald-500' : 'bg-amber-500'} animate-pulse`} />
                <span className="text-xs font-semibold text-slate-700">
                  {isLiveBackend ? 'PHP 8.2 API Server Connected & Healthy' : 'Running in Offline / Standalone Demo Mode (Seed data loaded)'}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={handleTestBackend}
            disabled={testing}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${testing ? 'animate-spin' : ''}`} />
            {testing ? 'Testing...' : 'Test Connection'}
          </button>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed space-y-2">
          <div className="flex justify-between">
            <span className="font-medium text-slate-500">Local PHP Server Command:</span>
            <span className="font-mono font-bold text-slate-800">php -S localhost:8000 backend/router.php</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium text-slate-500">Database Name:</span>
            <span className="font-mono font-bold text-slate-800">crimeguard_db (MySQL / MariaDB)</span>
          </div>
          <div className="flex justify-between">
            <span className="font-medium text-slate-500">Web Setup &amp; Seed Wizard:</span>
            <a
              href="/setup.php"
              target="_blank"
              rel="noreferrer"
              className="text-sky-600 hover:underline font-bold flex items-center gap-1"
            >
              Open Setup Wizard <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      {/* General Settings Form */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-md space-y-6">
        <h3 className="font-bold text-slate-900 text-base">Application Identity &amp; Emergency Directives</h3>

        <form onSubmit={handleSaveSettings} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="settings-app-name" className="block text-xs font-semibold text-slate-700 mb-1">Application Name</label>
              <input
                id="settings-app-name"
                type="text"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500"
              />
            </div>
            <div>
              <label htmlFor="settings-emergency-numbers" className="block text-xs font-semibold text-slate-700 mb-1">Emergency Numbers Display</label>
              <input
                id="settings-emergency-numbers"
                type="text"
                value={emergencyPhone}
                onChange={(e) => setEmergencyPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500"
              />
            </div>
          </div>

          <div className="pt-2">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                id="settings-maintenance-mode"
                type="checkbox"
                checked={maintenanceMode}
                onChange={(e) => setMaintenanceMode(e.target.checked)}
                className="w-4 h-4 rounded text-sky-600"
              />
              <span className="text-xs font-medium text-slate-700">
                Activate Scheduled Maintenance Banner (Displays notification on public portal)
              </span>
            </label>
          </div>

          <div className="pt-4 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-sm transition"
            >
              Save Configuration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};


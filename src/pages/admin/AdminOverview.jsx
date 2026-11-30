import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  Building2, 
  FileText, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  BarChart3, 
  FileClock,
  ArrowRight,
  TrendingUp,
  PieChart as PieIcon
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Legend, 
  CartesianGrid, 
  PieChart, 
  Pie, 
  Cell 
} from 'recharts';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { StatCard } from '../../components/common/StatCard';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';

export const AdminOverview = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [overviewData, auditData] = await Promise.all([
          api.analytics.getOverview('admin'),
          api.audit.getAll({ limit: 5 }),
        ]);
        setAnalytics(overviewData);
        setAuditLogs(auditData.logs || []);
      } catch (err) {
        // Fallback
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <LoadingSkeleton lines={8} />;
  }

  const stats = analytics?.stats || {
    registered_citizens: 3,
    active_officers: 3,
    police_stations: 4,
    total_reports: 6,
    pending_reports: 4,
    resolved_reports: 2,
  };

  const monthlyData = analytics?.charts?.monthly_trend || [
    { month_label: 'May 2026', total_reports: 18, resolved_count: 14 },
    { month_label: 'Jun 2026', total_reports: 24, resolved_count: 19 },
    { month_label: 'Jul 2026', total_reports: 31, resolved_count: 25 },
    { month_label: 'Aug 2026', total_reports: 28, resolved_count: 22 },
    { month_label: 'Sep 2026', total_reports: 35, resolved_count: 29 },
    { month_label: 'Oct 2026', total_reports: 42, resolved_count: 33 },
  ];

  const statusPieData = analytics?.charts?.status_distribution?.map((s) => ({
    name: s.status.replace('_', ' ').toUpperCase(),
    value: Number(s.count),
  })) || [
    { name: 'UNDER INVESTIGATION', value: 2 },
    { name: 'EVIDENCE LOGGED', value: 1 },
    { name: 'IN COURT', value: 1 },
    { name: 'RESOLVED', value: 2 },
  ];

  const PIE_COLORS = ['#0ea5e9', '#6366f1', '#f59e0b', '#10b981', '#ef4444', '#8b5cf6'];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-slate-200 gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
              System Administration
            </span>
            <span className="text-xs text-slate-500 font-medium">Root Infrastructure Security</span>
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
            CrimeGuard Master Administration
          </h1>
          <p className="text-xs text-slate-500">
            System health, compliance auditing, user roles, and precinct directory management.
          </p>
        </div>

        <Link
          to="/admin/users"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm transition shrink-0"
        >
          <Users className="w-4 h-4" />
          Manage Users &amp; Roles
        </Link>
      </div>

      {/* 6 Metric Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <StatCard
          title="Citizens"
          value={stats.registered_citizens}
          subtitle="Registered accounts"
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Officers"
          value={stats.active_officers}
          subtitle="Active detectives"
          icon={ShieldCheck}
          color="indigo"
        />
        <StatCard
          title="Stations"
          value={stats.police_stations}
          subtitle="Covered precincts"
          icon={Building2}
          color="purple"
        />
        <StatCard
          title="Total Reports"
          value={stats.total_reports}
          subtitle="Cumulative filings"
          icon={FileText}
          color="sky"
        />
        <StatCard
          title="Pending Cases"
          value={stats.pending_reports}
          subtitle="Active inquiry"
          icon={Clock}
          color="amber"
        />
        <StatCard
          title="Resolved"
          value={stats.resolved_reports}
          subtitle="Concluded files"
          icon={CheckCircle2}
          color="emerald"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Trend (2 Cols) */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">System-wide Crime Intake &amp; Clearance Trend</h3>
              <p className="text-xs text-slate-500">Aggregated reporting numbers across all police divisions</p>
            </div>
            <TrendingUp className="w-4 h-4 text-sky-600" />
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="month_label" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '12px' }}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }} />
                <Line type="monotone" dataKey="total_reports" name="Total Filed" stroke="#0ea5e9" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="resolved_count" name="Resolved" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution Pie (1 Col) */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">Status Distribution</h3>
              <p className="text-xs text-slate-500">Breakdown of current lifecycle</p>
            </div>
            <PieIcon className="w-4 h-4 text-indigo-600" />
          </div>

          <div className="h-72 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {statusPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '12px', border: 'none', color: '#fff', fontSize: '11px' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recent System Audit Logs */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Security &amp; Compliance Audit Stream</h3>
            <p className="text-xs text-slate-500">Live immutable audit trail of state changes and user logins.</p>
          </div>
          <Link
            to="/admin/audit"
            className="text-xs font-bold text-sky-600 hover:underline flex items-center gap-1"
          >
            All Audit Records <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/75 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-bold">
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">User / Actor</th>
                <th className="py-3 px-4">Entity Type</th>
                <th className="py-3 px-4">Details</th>
                <th className="py-3 px-4">IP Address</th>
                <th className="py-3 px-4 text-right">Timestamp</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/80">
                  <td className="py-3.5 px-4 font-mono font-bold text-slate-900">
                    <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-[10px]">
                      {log.action}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-slate-800">
                    {log.user_name || 'System Daemon'}
                  </td>
                  <td className="py-3.5 px-4 text-slate-500 font-mono">
                    {log.entity_type}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 truncate max-w-xs">
                    {log.details}
                  </td>
                  <td className="py-3.5 px-4 text-slate-400 font-mono">
                    {log.ip_address}
                  </td>
                  <td className="py-3.5 px-4 text-right text-slate-400 font-mono text-[11px]">
                    {log.created_at}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};


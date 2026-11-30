import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  FilePlus, 
  Clock, 
  Search, 
  CheckCircle2, 
  Send,
  Upload,
  Calendar,
  MapPin,
  Eye,
  X,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { useToast } from '../../context/ToastContext';

export const CitizenOverview = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [activeTab, setActiveTab] = useState('report'); // 'report' or 'my-reports'
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [categories, setCategories] = useState([]);
  const [myReports, setMyReports] = useState([]);
  const [selectedCase, setSelectedCase] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Report Form State
  const [form, setForm] = useState({
    category_id: '1',
    priority: 'medium',
    station_id: '1',
    incident_date: new Date().toISOString().split('T')[0],
    incident_time: '12:00',
    incident_location: '',
    description: '',
    is_anonymous: false,
    contact_email: user?.email || '',
    contact_phone: user?.phone || '',
  });
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [submittedResult, setSubmittedResult] = useState(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [cats, reportsData] = await Promise.all([
        api.categories.getAll(),
        api.reports.getAll({ role: 'citizen', user_id: user?.id })
      ]);
      setCategories(cats || []);
      if (cats && cats.length > 0 && !form.category_id) {
        setForm(prev => ({ ...prev, category_id: cats[0].id.toString() }));
      }
      setMyReports(reportsData?.reports || []);
    } catch (err) {
      // Handled by api fallback
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleFileChange = (e) => {
    if (e.target.files) {
      setSelectedFiles(prev => [...prev, ...Array.from(e.target.files)]);
    }
  };

  const removeFile = (index) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!form.category_id) {
      addToast('Please select a crime category.', 'warning');
      return;
    }
    if (!form.incident_location.trim()) {
      addToast('Please enter the incident location.', 'warning');
      return;
    }
    if (!form.description.trim() || form.description.trim().length < 15) {
      addToast('Please provide a description (at least 15 characters).', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        category_id: form.category_id,
        station_id: form.station_id,
        priority: form.priority,
        incident_date: form.incident_date,
        incident_time: form.incident_time,
        incident_location: form.incident_location,
        description: form.description,
        is_anonymous: form.is_anonymous ? 1 : 0,
        contact_email: user?.email || form.contact_email,
        contact_phone: user?.phone || form.contact_phone,
        citizen_id: user?.id || null,
      };

      const result = await api.reports.create(payload);

      if (selectedFiles.length > 0 && result.id) {
        for (const file of selectedFiles) {
          const formData = new FormData();
          formData.append('report_id', result.id);
          formData.append('file', file);
          formData.append('description', 'Supporting evidence');
          await api.evidence.upload(formData);
        }
      }

      setSubmittedResult(result);
      addToast(`Crime report submitted! ID: ${result.reference_number}`, 'success');
      loadData(); // Refresh list
    } catch (err) {
      addToast(err.message || 'Failed to submit report.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setForm({
      category_id: categories[0]?.id?.toString() || '1',
      priority: 'medium',
      station_id: '1',
      incident_date: new Date().toISOString().split('T')[0],
      incident_time: '12:00',
      incident_location: '',
      description: '',
      is_anonymous: false,
      contact_email: user?.email || '',
      contact_phone: user?.phone || '',
    });
    setSelectedFiles([]);
    setSubmittedResult(null);
  };

  const filteredReports = myReports.filter(r => 
    r.reference_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.category_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    r.incident_location?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    total: myReports.length,
    inProgress: myReports.filter(r => ['submitted', 'under_review', 'under_investigation'].includes(r.status)).length,
    resolved: myReports.filter(r => ['resolved', 'closed'].includes(r.status)).length,
  };

  return (
    <div className="space-y-6 max-w-5xl pb-12">
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-sky-400">
            Citizen Crime Reporting Portal
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-white mt-1">
            Welcome, {user?.full_name || 'Citizen'}
          </h1>
          <p className="text-xs text-slate-300 mt-1 max-w-md">
            Lodge incident complaints directly to your local precinct and track investigation milestones in real-time.
          </p>
        </div>

        {/* Tab Controls */}
        <div className="flex items-center bg-slate-800/90 p-1.5 rounded-2xl border border-slate-700">
          <button
            onClick={() => setActiveTab('report')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'report'
                ? 'bg-sky-500 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <FilePlus className="w-4 h-4" />
            <span>Report a Crime</span>
          </button>
          <button
            onClick={() => setActiveTab('my-reports')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
              activeTab === 'my-reports'
                ? 'bg-sky-500 text-slate-950 shadow-sm'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>My Reports ({myReports.length})</span>
          </button>
        </div>
      </div>

      {/* 2. Quick Stat Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500">Total Reports Filed</div>
            <div className="text-2xl font-black text-slate-900 mt-1">{stats.total}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <FileText className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500">Under Investigation</div>
            <div className="text-2xl font-black text-indigo-600 mt-1">{stats.inProgress}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500">Cases Resolved</div>
            <div className="text-2xl font-black text-emerald-600 mt-1">{stats.resolved}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle2 className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* 3. TAB 1: REPORT A CRIME FORM */}
      {activeTab === 'report' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 sm:p-8 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                File an Incident Report
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Provide accurate incident specifics. Your report will be assigned to a station officer immediately.
              </p>
            </div>
            {submittedResult && (
              <button
                onClick={resetForm}
                className="text-xs font-bold text-sky-600 hover:text-sky-700 px-3 py-1.5 rounded-lg bg-sky-50"
              >
                + File Another Report
              </button>
            )}
          </div>

          {submittedResult ? (
            /* Success Screen */
            <div className="p-8 sm:p-12 text-center space-y-5 max-w-lg mx-auto">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider">
                  Report Lodged Successfully
                </span>
                <h3 className="text-xl font-black text-slate-900 mt-1">
                  Reference: {submittedResult.reference_number}
                </h3>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                  Your incident has been recorded in the precinct system. Station supervisors will review and designate an investigating officer.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left text-xs space-y-1.5 font-mono">
                <div className="text-slate-500 text-[11px] font-sans font-semibold uppercase">Official Receipt</div>
                <div><span className="text-slate-400">Case ID:</span> <strong className="text-slate-800">{submittedResult.reference_number}</strong></div>
                <div><span className="text-slate-400">Date Logged:</span> <span className="text-slate-700">{new Date().toLocaleString()}</span></div>
                <div><span className="text-slate-400">Jurisdiction:</span> <span className="text-slate-700">Central Metropolitan Police Station</span></div>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => {
                    setActiveTab('my-reports');
                    resetForm();
                  }}
                  className="px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-sm transition"
                >
                  View My Reports
                </button>
                <button
                  onClick={resetForm}
                  className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs transition"
                >
                  Submit Another
                </button>
              </div>
            </div>
          ) : (
            /* Main Report Form */
            <form onSubmit={handleReportSubmit} className="p-6 sm:p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="quick-report-category" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Crime Category <span className="text-rose-500">*</span>
                  </label>
                  <select
                    id="quick-report-category"
                    value={form.category_id}
                    onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs bg-white"
                    required
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="quick-report-priority" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Priority / Urgency
                  </label>
                  <select
                    id="quick-report-priority"
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs bg-white"
                  >
                    <option value="low">Low (Property damage, non-urgent lost items)</option>
                    <option value="medium">Medium (Theft, fraud, general burglary)</option>
                    <option value="high">High (Assault, robbery, serious offense)</option>
                    <option value="urgent">Urgent (Immediate active threat)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label htmlFor="quick-report-date" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Incident Date <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                    <input
                      id="quick-report-date"
                      type="date"
                      value={form.incident_date}
                      onChange={(e) => setForm({ ...form, incident_date: e.target.value })}
                      max={new Date().toISOString().split('T')[0]}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="quick-report-time" className="block text-xs font-bold text-slate-700 mb-1.5">
                    Incident Time (approximate)
                  </label>
                  <div className="relative">
                    <Clock className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                    <input
                      id="quick-report-time"
                      type="time"
                      value={form.incident_time}
                      onChange={(e) => setForm({ ...form, incident_time: e.target.value })}
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label htmlFor="quick-report-location" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Specific Location / Landmark <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <MapPin className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
                  <input
                    id="quick-report-location"
                    type="text"
                    required
                    value={form.incident_location}
                    onChange={(e) => setForm({ ...form, incident_location: e.target.value })}
                    placeholder="e.g. 5th Avenue Metro Station, Near East Exit"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="quick-report-description" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Incident Narrative &amp; Details <span className="text-rose-500">*</span>
                </label>
                <textarea
                  id="quick-report-description"
                  required
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Provide an objective description: what happened, persons involved, vehicle numbers, stolen items, sequence of events..."
                  className="w-full p-3.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs leading-relaxed"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Minimum 15 characters. Be as precise as possible.
                </span>
              </div>

              {/* Optional Evidence Files */}
              <div>
                <p className="block text-xs font-bold text-slate-700 mb-1.5">
                  Supporting Evidence / Photos (Optional)
                </p>
                <div className="border-2 border-dashed border-slate-300 rounded-2xl p-4 text-center hover:border-sky-500 transition">
                  <Upload className="w-6 h-6 text-slate-400 mx-auto mb-1" />
                  <label className="cursor-pointer text-xs font-bold text-sky-600 hover:text-sky-700">
                    <span>Upload files</span>
                    <input
                      id="quick-report-evidence"
                      type="file"
                      multiple
                      accept="image/*,.pdf,.doc,.docx"
                      onChange={handleFileChange}
                      className="hidden"
                    />
                  </label>
                  <p className="text-[11px] text-slate-400 mt-0.5">Images, documents, receipts up to 10MB each</p>
                </div>

                {selectedFiles.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {selectedFiles.map((f, i) => (
                      <span key={i} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs border border-slate-200">
                        <span className="max-w-[150px] truncate">{f.name}</span>
                        <button type="button" onClick={() => removeFile(i)} className="text-slate-400 hover:text-rose-600">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="pt-2 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-md transition disabled:opacity-50"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Lodging Report...' : 'Submit Incident Report'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* 4. TAB 2: MY FILED REPORTS */}
      {activeTab === 'my-reports' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-6 sm:p-8 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                My Incident Reports
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Track status updates and investigating officer assignments.
              </p>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                aria-label="Search reports by reference or category"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search reference or category..."
                className="pl-9 pr-4 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500 w-full sm:w-64"
              />
            </div>
          </div>

          {filteredReports.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-400 flex items-center justify-center mx-auto border border-slate-100">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-800">No Reports Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                You haven't filed any reports yet, or no complaints match your search query.
              </p>
              <button
                onClick={() => setActiveTab('report')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-sky-600 text-white text-xs font-bold shadow-sm"
              >
                <FilePlus className="w-4 h-4" />
                <span>File a Report Now</span>
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredReports.map((report) => (
                <div key={report.id} className="p-5 sm:p-6 hover:bg-slate-50/80 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-slate-900">
                        {report.reference_number}
                      </span>
                      <StatusBadge status={report.status} />
                      <PriorityBadge priority={report.priority} />
                    </div>

                    <h4 className="text-sm font-bold text-slate-800">
                      {report.category_name}
                    </h4>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {report.incident_location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        {report.incident_date}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                      {report.description}
                    </p>
                  </div>

                  <button
                    onClick={() => setSelectedCase(report)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition shrink-0"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Progress</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Case Details Modal */}
      {selectedCase && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-3xl p-6 sm:p-8 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-mono font-bold text-sky-600">
                  {selectedCase.reference_number}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">
                  {selectedCase.category_name} Investigation Status
                </h3>
              </div>
              <button
                onClick={() => setSelectedCase(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Current Status</span>
                <div className="mt-1">
                  <StatusBadge status={selectedCase.status} />
                </div>
              </div>
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                <span className="text-slate-400 block text-[11px]">Priority</span>
                <div className="mt-1">
                  <PriorityBadge priority={selectedCase.priority} />
                </div>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              <div>
                <span className="text-slate-400 block text-[11px]">Incident Location</span>
                <span className="text-slate-800 font-medium">{selectedCase.incident_location}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Incident Date</span>
                <span className="text-slate-800 font-medium">{selectedCase.incident_date}</span>
              </div>
              <div>
                <span className="text-slate-400 block text-[11px]">Incident Description</span>
                <p className="text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed mt-1">
                  {selectedCase.description}
                </p>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedCase(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

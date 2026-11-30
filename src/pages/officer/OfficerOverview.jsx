import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  Clock, 
  CheckCircle2, 
  Search, 
  Shield, 
  MapPin, 
  Calendar, 
  FileText, 
  User, 
  Phone, 
  Mail, 
  X, 
  Send,
  MessageSquare,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { api } from '../../services/api';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';
import { useToast } from '../../context/ToastContext';

export const OfficerOverview = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [loading, setLoading] = useState(true);
  const [assignedCases, setAssignedCases] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Selected Case for Modal / Inspection
  const [selectedCase, setSelectedCase] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [statusComment, setStatusComment] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // New Note state
  const [noteText, setNoteText] = useState('');
  const [addingNote, setAddingNote] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await api.reports.getAll({ role: 'officer', user_id: user?.id });
      setAssignedCases(res.reports || []);
    } catch (err) {
      // Handled
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!selectedCase || !newStatus) return;

    setUpdatingStatus(true);
    try {
      await api.reports.updateStatus(selectedCase.id, newStatus, statusComment);
      addToast(`Case #${selectedCase.reference_number} status updated to ${newStatus.replace('_', ' ')}.`, 'success');
      
      // Update local state
      setSelectedCase(prev => ({ ...prev, status: newStatus }));
      setAssignedCases(prev => prev.map(c => c.id === selectedCase.id ? { ...c, status: newStatus } : c));
      setStatusComment('');
    } catch (err) {
      addToast(err.message || 'Failed to update status.', 'error');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!selectedCase || !noteText.trim()) return;

    setAddingNote(true);
    try {
      await api.notes.create(selectedCase.id, noteText.trim());
      addToast('Investigation note saved successfully.', 'success');
      
      const newNoteObj = {
        id: Date.now(),
        note: noteText.trim(),
        author_name: user?.full_name || 'Inspector',
        created_at: new Date().toLocaleString()
      };
      
      setSelectedCase(prev => ({
        ...prev,
        investigation_notes: [newNoteObj, ...(prev.investigation_notes || [])]
      }));
      setNoteText('');
    } catch (err) {
      addToast(err.message || 'Failed to add note.', 'error');
    } finally {
      setAddingNote(false);
    }
  };

  const openCaseDetails = (c) => {
    setSelectedCase(c);
    setNewStatus(c.status);
    setStatusComment('');
    setNoteText('');
  };

  const filteredCases = assignedCases.filter(c => {
    const matchesSearch = 
      c.reference_number?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.category_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.incident_location?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.citizen_name?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const stats = {
    total: assignedCases.length,
    active: assignedCases.filter(c => ['assigned', 'under_review', 'under_investigation'].includes(c.status)).length,
    resolved: assignedCases.filter(c => ['resolved', 'closed'].includes(c.status)).length,
  };

  if (loading) {
    return <LoadingSkeleton lines={5} />;
  }

  return (
    <div className="space-y-6 max-w-5xl pb-12">
      {/* 1. Header Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-bold px-2.5 py-0.5 rounded-full bg-sky-500/20 text-sky-400 border border-sky-400/30">
              Badge #{user?.badge_number || 'CP-4401'}
            </span>
            <span className="text-xs text-slate-400">
              {user?.station_name || 'Central Metropolitan Precinct'}
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white mt-1.5">
            Inspector {user?.full_name || 'Officer'}
          </h1>
          <p className="text-xs text-slate-300 mt-1 max-w-md">
            Review assigned investigations, update case milestones, and log confidential progress notes.
          </p>
        </div>

        <div className="px-4 py-2.5 rounded-2xl bg-slate-800/80 border border-slate-700/80 text-right">
          <span className="text-[11px] text-slate-400 uppercase font-semibold block">Active Queue</span>
          <span className="text-lg font-black text-sky-400">{stats.active} Cases</span>
        </div>
      </div>

      {/* 2. Stat Counters */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500">Total Assigned</div>
            <div className="text-2xl font-black text-slate-900 mt-1">{stats.total}</div>
          </div>
          <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
            <Briefcase className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <div className="text-xs font-medium text-slate-500">Active Investigations</div>
            <div className="text-2xl font-black text-indigo-600 mt-1">{stats.active}</div>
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

      {/* 3. Assigned Cases Table & Search */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Assigned Investigation Caseload
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Click any case to inspect incident details, update status, or add investigation notes.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
              <input
                aria-label="Search cases by case number, category, or citizen"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search case #, category, citizen..."
                className="pl-9 pr-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500 w-full sm:w-56"
              />
            </div>

            <select
              aria-label="Filter cases by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-sky-500 bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="under_investigation">Under Investigation</option>
              <option value="under_review">Under Review</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        </div>

        {filteredCases.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-50 text-slate-400 flex items-center justify-center mx-auto border border-slate-100">
              <Briefcase className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-slate-800">No Cases Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              There are currently no assigned reports matching your search or filter criteria.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filteredCases.map((c) => (
              <div
                key={c.id}
                className="p-5 sm:p-6 hover:bg-slate-50/80 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 max-w-2xl">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono font-bold text-slate-900">
                      {c.reference_number}
                    </span>
                    <StatusBadge status={c.status} />
                    <PriorityBadge priority={c.priority} />
                    <span className="text-xs text-slate-400">|</span>
                    <span className="text-xs font-bold text-slate-700">{c.category_name}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400" />
                      {c.incident_location}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {c.incident_date}
                    </span>
                    {c.citizen_name && (
                      <span className="flex items-center gap-1 text-slate-600 font-medium">
                        <User className="w-3.5 h-3.5 text-slate-400" />
                        Complainant: {c.citizen_name}
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 mt-1">
                    {c.description}
                  </p>
                </div>

                <button
                  onClick={() => openCaseDetails(c)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition shrink-0 shadow-sm"
                >
                  <span>Manage Case</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. MODAL: Case Inspection, Status Update & Notes */}
      {selectedCase && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-2xl rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl max-h-[92vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold text-sky-600">
                    {selectedCase.reference_number}
                  </span>
                  <StatusBadge status={selectedCase.status} />
                  <PriorityBadge priority={selectedCase.priority} />
                </div>
                <h3 className="text-base font-bold text-slate-900 mt-1">
                  {selectedCase.category_name} Investigation
                </h3>
              </div>
              <button
                onClick={() => setSelectedCase(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Case Details Box */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="text-slate-400 block text-[11px]">Location</span>
                  <span className="text-slate-800 font-semibold">{selectedCase.incident_location}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[11px]">Incident Date</span>
                  <span className="text-slate-800 font-semibold">{selectedCase.incident_date}</span>
                </div>
              </div>

              <div>
                <span className="text-slate-400 block text-[11px]">Narrative</span>
                <p className="text-slate-700 bg-white p-3 rounded-xl border border-slate-200 leading-relaxed mt-1">
                  {selectedCase.description}
                </p>
              </div>

              {selectedCase.citizen_name && (
                <div className="pt-2 border-t border-slate-200/60 flex items-center gap-4 text-[11px] text-slate-600">
                  <span>Complainant: <strong>{selectedCase.citizen_name}</strong></span>
                  {selectedCase.contact_email && <span>Email: {selectedCase.contact_email}</span>}
                  {selectedCase.contact_phone && <span>Phone: {selectedCase.contact_phone}</span>}
                </div>
              )}
            </div>

            {/* Action 1: Update Case Status */}
            <form onSubmit={handleStatusUpdate} className="p-4 rounded-2xl border border-slate-200 space-y-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <Shield className="w-3.5 h-3.5 text-sky-600" />
                <span>Update Investigation Status</span>
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="dashboard-case-status" className="block text-[11px] font-semibold text-slate-600 mb-1">
                    New Status
                  </label>
                  <select
                    id="dashboard-case-status"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500 bg-white"
                  >
                    <option value="under_review">Under Review</option>
                    <option value="under_investigation">Under Investigation</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="dashboard-status-remark" className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Citizen Progress Remark
                  </label>
                  <input
                    id="dashboard-status-remark"
                    type="text"
                    value={statusComment}
                    onChange={(e) => setStatusComment(e.target.value)}
                    placeholder="e.g. Evidence verified, suspect questioned..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={updatingStatus || newStatus === selectedCase.status}
                  className="px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-sm transition disabled:opacity-40"
                >
                  {updatingStatus ? 'Updating...' : 'Save Status'}
                </button>
              </div>
            </form>

            {/* Action 2: Add Investigation Note */}
            <form onSubmit={handleAddNote} className="p-4 rounded-2xl border border-slate-200 space-y-3">
              <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-indigo-600" />
                <span>Add Confidential Investigation Note</span>
              </h4>

              <textarea
                aria-label="Confidential investigation note"
                rows={3}
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Record witness statements, forensic updates, or internal police observations..."
                className="w-full p-3 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500 leading-relaxed"
                required
              />

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  disabled={addingNote || !noteText.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm transition disabled:opacity-40"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{addingNote ? 'Saving...' : 'Add Note'}</span>
                </button>
              </div>

              {/* Display existing notes if any */}
              {selectedCase.investigation_notes && selectedCase.investigation_notes.length > 0 && (
                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <span className="text-[11px] font-bold text-slate-500 block">Existing Case Notes</span>
                  {selectedCase.investigation_notes.map((n, i) => (
                    <div key={i} className="p-2.5 rounded-lg bg-slate-50 border border-slate-100 text-xs">
                      <p className="text-slate-700">{n.note}</p>
                      <div className="text-[10px] text-slate-400 mt-1 flex justify-between">
                        <span>{n.author_name}</span>
                        <span>{n.created_at}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </form>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setSelectedCase(null)}
                className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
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

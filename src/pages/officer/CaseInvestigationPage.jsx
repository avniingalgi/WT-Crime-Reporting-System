import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  ArrowLeft, 
  ShieldCheck, 
  Calendar, 
  MapPin, 
  Building2, 
  User, 
  Phone, 
  Mail, 
  CheckSquare, 
  Plus, 
  Upload, 
  FileText, 
  Lock, 
  MessageSquare, 
  Clock, 
  AlertTriangle, 
  CheckCircle2, 
  X,
  Send,
  EyeOff
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { StatusBadge } from '../../components/common/StatusBadge';
import { PriorityBadge } from '../../components/common/PriorityBadge';
import { ConfirmModal } from '../../components/common/ConfirmModal';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';

export const CaseInvestigationPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [caseData, setCaseData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('notes'); // 'notes', 'tasks', 'evidence', 'history'

  // Status Change Dialog State
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [targetStatus, setTargetStatus] = useState('under_investigation');
  const [publicUpdateComment, setPublicUpdateComment] = useState('');
  const [internalComment, setInternalComment] = useState('');
  const [resolutionSummary, setResolutionSummary] = useState('');
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // New Note State
  const [noteText, setNoteText] = useState('');
  const [noteType, setNoteType] = useState('action_taken');
  const [addingNote, setAddingNote] = useState(false);

  // New Task State
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDueDate, setTaskDueDate] = useState('');
  const [addingTask, setAddingTask] = useState(false);

  // Evidence Upload State
  const [evidenceFile, setEvidenceFile] = useState(null);
  const [evidenceDesc, setEvidenceDesc] = useState('');
  const [isSensitiveEvidence, setIsSensitiveEvidence] = useState(false);
  const [uploadingEvidence, setUploadingEvidence] = useState(false);

  const loadCase = async () => {
    try {
      const data = await api.reports.getById(id);
      setCaseData(data);
      if (data?.report?.status) {
        setTargetStatus(data.report.status);
      }
    } catch (err) {
      addToast(err.message || 'Failed to load case.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCase();
  }, [id]);

  // Handle Status Update
  const handleConfirmStatusChange = async () => {
    setUpdatingStatus(true);
    try {
      await api.reports.updateStatus({
        report_id: id,
        status: targetStatus,
        public_comment: publicUpdateComment,
        internal_comment: internalComment,
        resolution_summary: resolutionSummary,
      });
      addToast(`Case transitioned to ${targetStatus.replace('_', ' ')}. Citizen notified.`, 'success');
      setStatusModalOpen(false);
      setPublicUpdateComment('');
      setInternalComment('');
      setResolutionSummary('');
      loadCase();
    } catch (err) {
      addToast(err.message || 'Status transition failed.', 'error');
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Handle Adding Internal Note
  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setAddingNote(true);
    try {
      await api.notes.create({
        report_id: id,
        note_type: noteType,
        note_text: noteText,
      });
      addToast('Confidential investigation note recorded.', 'success');
      setNoteText('');
      loadCase();
    } catch (err) {
      addToast(err.message || 'Failed to save note.', 'error');
    } finally {
      setAddingNote(false);
    }
  };

  // Handle Adding Task
  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    setAddingTask(true);
    try {
      await api.tasks.create({
        report_id: id,
        title: taskTitle,
        due_date: taskDueDate || null,
      });
      addToast('Investigation task added to docket.', 'success');
      setTaskTitle('');
      setTaskDueDate('');
      loadCase();
    } catch (err) {
      addToast(err.message || 'Failed to add task.', 'error');
    } finally {
      setAddingTask(false);
    }
  };

  // Toggle Task Completion
  const handleToggleTask = async (taskId, currentStatus) => {
    const newStatus = currentStatus === 'completed' ? 'pending' : 'completed';
    try {
      await api.tasks.update({ task_id: taskId, status: newStatus });
      addToast(`Task marked as ${newStatus}.`, 'info');
      loadCase();
    } catch (err) {
      addToast('Failed to update task.', 'error');
    }
  };

  // Handle Upload Evidence
  const handleUploadEvidence = async (e) => {
    e.preventDefault();
    if (!evidenceFile) {
      addToast('Please select a file to upload.', 'warning');
      return;
    }
    setUploadingEvidence(true);
    try {
      const formData = new FormData();
      formData.append('report_id', id);
      formData.append('file', evidenceFile);
      formData.append('description', evidenceDesc || 'Investigating officer forensic evidence');
      formData.append('is_sensitive', isSensitiveEvidence ? '1' : '0');

      await api.evidence.upload(formData);
      addToast('Evidence file logged into secure forensic storage.', 'success');
      setEvidenceFile(null);
      setEvidenceDesc('');
      loadCase();
    } catch (err) {
      addToast(err.message || 'Upload failed.', 'error');
    } finally {
      setUploadingEvidence(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6">
        <LoadingSkeleton lines={8} />
      </div>
    );
  }

  if (!caseData || !caseData.report) {
    return (
      <div className="p-8 text-center text-sm text-slate-500">
        Investigation case could not be located.
      </div>
    );
  }

  const { report, status_history, evidence, notes, tasks } = caseData;

  const validStatuses = [
    { value: 'under_investigation', label: 'In Investigation' },
    { value: 'evidence_collected', label: 'Evidence Collected' },
    { value: 'in_court', label: 'In Court / Chargesheet Filed' },
    { value: 'resolved', label: 'Case Resolved (Concluded)' },
    { value: 'dismissed', label: 'Dismissed / Inadmissible' },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Top Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/officer/assigned"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Assigned Cases
        </Link>
        <span className="text-xs font-mono font-bold text-slate-400">
          INVESTIGATION HUB • CRIMEGUARD ID #{report.id}
        </span>
      </div>

      {/* Case Overview Banner Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-md p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">
                Case Docket
              </span>
              <PriorityBadge priority={report.priority} />
            </div>
            <h1 className="text-3xl font-black text-slate-900 tracking-tight font-mono mt-1">
              {report.reference_number}
            </h1>
            <p className="mt-1 text-sm font-semibold text-slate-700">
              {report.category_name}
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end gap-3">
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-semibold uppercase">Current Status:</span>
              <StatusBadge status={report.status} />
            </div>

            {/* Quick Status Transition Button */}
            <button
              onClick={() => setStatusModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-sm transition"
            >
              <Clock className="w-4 h-4" />
              Update Investigation Status
            </button>
          </div>
        </div>

        {/* Particulars Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 py-2 text-xs">
          <div className="space-y-1">
            <span className="text-slate-400 font-semibold block uppercase tracking-wider">Incident Time &amp; Place</span>
            <div className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-sky-600" />
              {report.incident_date} {report.incident_time && `@ ${report.incident_time}`}
            </div>
            <div className="text-slate-600 flex items-center gap-1.5 mt-0.5">
              <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="truncate">{report.incident_location}</span>
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-slate-400 font-semibold block uppercase tracking-wider">Complainant / Reporter</span>
            {report.is_anonymous ? (
              <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 text-slate-700 font-bold text-xs">
                <EyeOff className="w-3.5 h-3.5" /> Anonymous Reporter
              </div>
            ) : (
              <div>
                <div className="font-bold text-slate-900 text-sm">{report.citizen_name || 'Complainant'}</div>
                <div className="text-slate-500">{report.citizen_email || report.contact_email}</div>
                {report.contact_phone && <div className="text-slate-500">{report.contact_phone}</div>}
              </div>
            )}
          </div>

          <div className="space-y-1">
            <span className="text-slate-400 font-semibold block uppercase tracking-wider">Investigating Assignment</span>
            <div className="font-bold text-slate-900 text-sm">
              {report.assigned_officer_name || user?.full_name}
            </div>
            <div className="text-slate-500 font-mono">
              Badge: #{report.assigned_officer_badge || user?.badge_number || 'CP-4401'}
            </div>
            <div className="text-slate-500">
              Station: {report.station_name || 'Central Division'}
            </div>
          </div>
        </div>

        {/* Narrative & Witnesses */}
        <div className="space-y-3 pt-4 border-t border-slate-100">
          <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
            Official Incident Statement
          </h3>
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs text-slate-800 leading-relaxed font-normal whitespace-pre-line">
            {report.description}
          </div>
          {report.witness_details && (
            <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-900">
              <span className="font-bold block mb-0.5">Witness Notes / Leads:</span>
              {report.witness_details}
            </div>
          )}
        </div>
      </div>

      {/* Tabs Menu */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('notes')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'notes'
              ? 'bg-slate-900 text-white shadow'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          Internal Notes ({notes?.length || 0})
        </button>

        <button
          onClick={() => setActiveTab('tasks')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'tasks'
              ? 'bg-slate-900 text-white shadow'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <CheckSquare className="w-3.5 h-3.5" />
          Investigation Tasks ({tasks?.length || 0})
        </button>

        <button
          onClick={() => setActiveTab('evidence')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'evidence'
              ? 'bg-slate-900 text-white shadow'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Upload className="w-3.5 h-3.5" />
          Evidence Files ({evidence?.length || 0})
        </button>

        <button
          onClick={() => setActiveTab('history')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition ${
            activeTab === 'history'
              ? 'bg-slate-900 text-white shadow'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          Case Timeline
        </button>
      </div>

      {/* TAB 1: INTERNAL INVESTIGATION NOTES (Confidential / Strict Officer Only) */}
      {activeTab === 'notes' && (
        <div className="space-y-6">
          {/* Note Form */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-rose-700 font-bold text-xs uppercase tracking-wider">
                <Lock className="w-4 h-4 text-rose-600" />
                Confidential Investigation Log (Strictly hidden from citizen)
              </div>
              <span className="text-[11px] text-slate-400">Timestamped &amp; Audited</span>
            </div>

            <form onSubmit={handleAddNote} className="space-y-3">
              <div className="flex items-center gap-3">
                <label htmlFor="investigation-note-type" className="text-xs font-semibold text-slate-700">Note Type:</label>
                <select
                  id="investigation-note-type"
                  value={noteType}
                  onChange={(e) => setNoteType(e.target.value)}
                  className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-medium focus:ring-2 focus:ring-sky-500"
                >
                  <option value="action_taken">Action Taken (Field inquiry, subpoena)</option>
                  <option value="forensic_finding">Forensic Finding (IP trace, fingerprints)</option>
                  <option value="witness_interview">Witness Interview Statement</option>
                  <option value="suspect_profile">Suspect Profile / Leads</option>
                  <option value="general">General Internal Remark</option>
                </select>
              </div>

              <textarea
                aria-label="Confidential investigation note"
                required
                rows={3}
                placeholder="Record confidential investigative finding, interview outcome, or search execution..."
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                className="w-full p-3.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs"
              />

              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={addingNote}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs transition disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  {addingNote ? 'Logging Note...' : 'Record Confidential Note'}
                </button>
              </div>
            </form>
          </div>

          {/* Notes List */}
          <div className="space-y-3">
            {notes?.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400 bg-white rounded-3xl border border-slate-200">
                No internal investigation notes logged yet.
              </div>
            ) : (
              notes.map((n) => (
                <div
                  key={n.id}
                  className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900">{n.officer_name}</span>
                      <span className="font-mono text-[10px] text-slate-400 uppercase">
                        [{n.note_type.replace('_', ' ')}]
                      </span>
                    </div>
                    <span className="text-[11px] font-mono text-slate-400">{n.created_at}</span>
                  </div>
                  <p className="text-slate-700 leading-relaxed whitespace-pre-line font-normal">
                    {n.note_text}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: INVESTIGATION TASKS CHECKLIST */}
      {activeTab === 'tasks' && (
        <div className="space-y-6">
          {/* Add Task Form */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Add Actionable Investigation Task</h3>
            <form onSubmit={handleAddTask} className="flex flex-col sm:flex-row gap-3">
              <input
                aria-label="Investigation task description"
                type="text"
                required
                placeholder="Task description (e.g., Pull CCTV from intersection, issue bank freeze order)..."
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500"
              />
              <input
                aria-label="Investigation task due date"
                type="date"
                value={taskDueDate}
                onChange={(e) => setTaskDueDate(e.target.value)}
                className="px-3 py-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500"
                title="Due Date"
              />
              <button
                type="submit"
                disabled={addingTask}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs transition shrink-0"
              >
                <Plus className="w-4 h-4" /> Add Task
              </button>
            </form>
          </div>

          {/* Tasks List */}
          <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm divide-y divide-slate-100 overflow-hidden">
            {tasks?.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No investigation tasks recorded for this docket.
              </div>
            ) : (
              tasks.map((t) => (
                <div
                  key={t.id}
                  className={`p-4 flex items-center justify-between gap-4 transition hover:bg-slate-50 ${
                    t.status === 'completed' ? 'bg-slate-50/50' : ''
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      aria-label={`${t.status === 'completed' ? 'Reopen' : 'Complete'} task: ${t.title}`}
                      type="checkbox"
                      checked={t.status === 'completed'}
                      onChange={() => handleToggleTask(t.id, t.status)}
                      className="mt-1 w-4 h-4 text-sky-600 rounded focus:ring-sky-500 cursor-pointer"
                    />
                    <div>
                      <span
                        className={`text-xs font-semibold block ${
                          t.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-900'
                        }`}
                      >
                        {t.title}
                      </span>
                      {t.due_date && (
                        <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3" /> Due by {t.due_date}
                        </span>
                      )}
                    </div>
                  </div>

                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                      t.status === 'completed'
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {t.status}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: EVIDENCE FILES */}
      {activeTab === 'evidence' && (
        <div className="space-y-6">
          {/* Upload New Evidence Card */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-900 text-sm">Upload Forensic / Digital Evidence</h3>
            <form onSubmit={handleUploadEvidence} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  aria-label="Evidence file to upload"
                  type="file"
                  required
                  accept=".pdf,.png,.jpg,.jpeg,.mp4,.docx,.zip"
                  onChange={(e) => setEvidenceFile(e.target.files[0])}
                  className="block w-full text-xs text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-sky-50 file:text-sky-700 hover:file:bg-sky-100"
                />
                <input
                  aria-label="Evidence description or forensic note"
                  type="text"
                  placeholder="Evidence description / forensic note..."
                  value={evidenceDesc}
                  onChange={(e) => setEvidenceDesc(e.target.value)}
                  className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isSensitiveEvidence}
                    onChange={(e) => setIsSensitiveEvidence(e.target.checked)}
                    className="rounded text-sky-600"
                  />
                  <span>Mark as sensitive (Withhold strictly from complainant view)</span>
                </label>

                <button
                  type="submit"
                  disabled={uploadingEvidence}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs transition disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {uploadingEvidence ? 'Uploading...' : 'Save Evidence'}
                </button>
              </div>
            </form>
          </div>

          {/* Evidence Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {evidence?.length === 0 ? (
              <div className="col-span-2 p-8 text-center text-xs text-slate-400 bg-white rounded-3xl border border-slate-200">
                No evidence items attached yet.
              </div>
            ) : (
              evidence.map((ev) => (
                <div
                  key={ev.id}
                  className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex items-start justify-between gap-3 text-xs"
                >
                  <div className="flex items-start gap-2.5 truncate">
                    <FileText className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
                    <div className="truncate">
                      <div className="font-bold text-slate-900 truncate">{ev.original_file_name}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {(ev.file_size_bytes / 1024).toFixed(0)} KB • {ev.file_type}
                      </div>
                      {ev.description && (
                        <p className="mt-1 text-slate-600 text-[11px] italic truncate">
                          {ev.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {ev.is_sensitive ? (
                    <span className="px-2 py-0.5 rounded bg-rose-50 text-rose-700 font-bold text-[10px] shrink-0">
                      Sensitive
                    </span>
                  ) : null}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: CASE TIMELINE HISTORY */}
      {activeTab === 'history' && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
          <h3 className="font-bold text-slate-900 text-sm uppercase tracking-wider">
            Chronological Audit History
          </h3>

          <div className="relative pl-6 space-y-6 before:absolute before:left-2 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
            {status_history?.map((step, idx) => (
              <div key={idx} className="relative">
                <div className="absolute -left-6 top-1.5 w-4 h-4 rounded-full bg-sky-600 ring-4 ring-white shrink-0 flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-white" />
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs space-y-1.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <StatusBadge status={step.new_status} />
                    <span className="text-[10px] font-mono text-slate-400">{step.created_at}</span>
                  </div>
                  <div className="text-slate-800 font-medium">
                    {step.public_comment || `Status updated to ${step.new_status}.`}
                  </div>
                  {step.internal_comment && (
                    <div className="pt-1 text-slate-500 italic text-[11px] border-t border-slate-200">
                      Internal Rationale: {step.internal_comment}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONFIRM STATUS TRANSITION MODAL */}
      <ConfirmModal
        isOpen={statusModalOpen}
        title="Transition Investigation Status"
        message="Update the formal workflow stage of this case. You can provide an approved notification update to the citizen as well as an internal audit note."
        confirmLabel={updatingStatus ? 'Updating...' : 'Apply Status Transition'}
        cancelLabel="Cancel"
        onConfirm={handleConfirmStatusChange}
        onCancel={() => setStatusModalOpen(false)}
      >
        <div className="space-y-4 text-xs text-left">
          <div>
            <label htmlFor="target-case-status" className="block font-bold text-slate-700 mb-1">Target Case Status</label>
            <select
              id="target-case-status"
              value={targetStatus}
              onChange={(e) => setTargetStatus(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold focus:ring-2 focus:ring-sky-500"
            >
              {validStatuses.map((st) => (
                <option key={st.value} value={st.value}>
                  {st.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="public-case-update" className="block font-bold text-slate-700 mb-1">
              Public Note for Complainant (Citizen will see this on tracking timeline)
            </label>
            <textarea
              id="public-case-update"
              rows={2}
              placeholder="e.g. Subpoena issued to financial intermediary; forensic fingerprints logged..."
              value={publicUpdateComment}
              onChange={(e) => setPublicUpdateComment(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label htmlFor="internal-case-rationale" className="block font-bold text-slate-700 mb-1">
              Internal Confidential Rationale (Officers &amp; Supervisors only)
            </label>
            <textarea
              id="internal-case-rationale"
              rows={2}
              placeholder="Internal justification for supervisor review and compliance audit..."
              value={internalComment}
              onChange={(e) => setInternalComment(e.target.value)}
              className="w-full p-2.5 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500"
            />
          </div>

          {(targetStatus === 'resolved' || targetStatus === 'dismissed') && (
            <div>
              <label htmlFor="case-resolution-summary" className="block font-bold text-emerald-800 mb-1">
                Final Case Summary / Resolution Details
              </label>
              <textarea
                id="case-resolution-summary"
                rows={2}
                placeholder="State final disposition (e.g., Assets repatriated, charges filed, suspect in custody)..."
                value={resolutionSummary}
                onChange={(e) => setResolutionSummary(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-emerald-300 bg-emerald-50/50 text-xs focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          )}
        </div>
      </ConfirmModal>
    </div>
  );
};


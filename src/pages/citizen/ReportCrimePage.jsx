import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  ShieldCheck, 
  ArrowRight, 
  ArrowLeft, 
  Upload, 
  MapPin, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  X,
  Send,
  EyeOff
} from 'lucide-react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export const ReportCrimePage = () => {
  const { user } = useAuth();
  const { addToast } = useToast();

  const [currentStep, setCurrentStep] = useState(1);
  const [categories, setCategories] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);

  // Form State
  const [form, setForm] = useState({
    category_id: '',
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

  useEffect(() => {
    const loadMetadata = async () => {
      try {
        const cats = await api.categories.getAll();
        setCategories(cats || []);
        if (cats && cats.length > 0 && !form.category_id) {
          setForm((prev) => ({ ...prev, category_id: cats[0].id.toString() }));
        }
      } catch (e) {
        // Fallback handled
      }
    };
    loadMetadata();
  }, []);

  const handleFileChange = (e) => {
    if (e.target.files) {
      setSelectedFiles((prev) => [...prev, ...Array.from(e.target.files)]);
    }
  };

  const removeFile = (index) => {
    setSelectedFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const validateStep = (step) => {
    if (step === 1) {
      if (!form.category_id) {
        addToast('Please select a crime category.', 'warning');
        return false;
      }
      if (!form.incident_location.trim()) {
        addToast('Please enter the incident location.', 'warning');
        return false;
      }
    } else if (step === 2) {
      if (!form.description.trim() || form.description.trim().length < 15) {
        addToast('Please describe the incident (at least 15 characters).', 'warning');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep((prev) => prev + 1);
    }
  };

  const handleSubmit = async () => {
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
        contact_email: form.contact_email,
        contact_phone: form.contact_phone,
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
      addToast(`Report registered! ID: ${result.reference_number}`, 'success');
    } catch (err) {
      addToast(err.message || 'Failed to submit report.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const selectedCategory = categories.find((c) => c.id.toString() === form.category_id.toString());

  // Success Confirmation Screen
  if (submittedResult) {
    return (
      <div className="max-w-xl mx-auto px-4 py-12 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto shadow-sm">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div>
          <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider font-mono">
            Report Registered Successfully
          </span>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
            Your Case Reference ID
          </h1>
          <div className="mt-4 inline-block px-6 py-3 rounded-2xl bg-slate-900 text-sky-400 font-mono text-2xl font-black tracking-wider">
            {submittedResult.reference_number}
          </div>
          <p className="mt-3 text-xs text-slate-500 max-w-sm mx-auto">
            Save this reference number. You can track investigation milestones anytime.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Link
            to={`/track?ref=${submittedResult.reference_number}`}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs shadow-sm transition"
          >
            Track This Report
          </Link>
          <Link
            to="/citizen"
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
      {/* Title */}
      <div>
        <h1 className="text-xl font-black text-slate-900 tracking-tight flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-sky-600" />
          Report a Crime / Incident
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Step {currentStep} of 3 — Fill in the incident details below.
        </p>
      </div>

      {/* Clean 3-Step Progress Bar */}
      <div className="flex items-center gap-2">
        {['Incident Details', 'Description & Files', 'Review & Submit'].map((title, idx) => {
          const stepNum = idx + 1;
          const isActive = currentStep === stepNum;
          const isDone = currentStep > stepNum;
          return (
            <div key={title} className="flex-1">
              <div
                className={`h-1.5 rounded-full transition-all ${
                  isDone ? 'bg-emerald-500' : isActive ? 'bg-sky-600' : 'bg-slate-200'
                }`}
              />
              <div className="text-[11px] font-semibold text-slate-500 mt-1 truncate">
                {stepNum}. {title}
              </div>
            </div>
          );
        })}
      </div>

      {/* Step Forms */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-5">
        {/* STEP 1: Details */}
        {currentStep === 1 && (
          <div className="space-y-4">
            <div>
              <label htmlFor="report-category" className="block text-xs font-semibold text-slate-700 mb-1">
                Crime Category *
              </label>
              <select
                id="report-category"
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500 text-xs font-medium"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="incident-date" className="block text-xs font-semibold text-slate-700 mb-1">
                  Incident Date *
                </label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    id="incident-date"
                    type="date"
                    required
                    value={form.incident_date}
                    onChange={(e) => setForm({ ...form, incident_date: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="incident-time" className="block text-xs font-semibold text-slate-700 mb-1">
                  Incident Time
                </label>
                <div className="relative">
                  <Clock className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                  <input
                    id="incident-time"
                    type="time"
                    value={form.incident_time}
                    onChange={(e) => setForm({ ...form, incident_time: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500"
                  />
                </div>
              </div>
            </div>

            <div>
              <label htmlFor="incident-location" className="block text-xs font-semibold text-slate-700 mb-1">
                Incident Location / Address *
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
                <input
                  id="incident-location"
                  type="text"
                  required
                  placeholder="e.g. Near Market Plaza, Sector 4, Main Street"
                  value={form.incident_location}
                  onChange={(e) => setForm({ ...form, incident_location: e.target.value })}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500"
                />
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: Description & Files */}
        {currentStep === 2 && (
          <div className="space-y-4">
            <div>
              <label htmlFor="incident-description" className="block text-xs font-semibold text-slate-700 mb-1">
                Incident Description *
              </label>
              <textarea
                id="incident-description"
                rows={5}
                required
                placeholder="Describe what occurred, any suspects observed, vehicles, or sequence of events..."
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full p-3 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-sky-500 leading-relaxed"
              />
              <div className="text-[11px] text-slate-400 mt-1">
                Please provide clear and truthful details.
              </div>
            </div>

            <div>
              <p className="block text-xs font-semibold text-slate-700 mb-1">
                Attach Photos / Documents (Optional)
              </p>
              <label className="border-2 border-dashed border-slate-300 rounded-2xl p-4 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-50 transition text-center">
                <Upload className="w-6 h-6 text-slate-400 mb-1" />
                <span className="text-xs font-semibold text-slate-700">Click to upload files</span>
                <span className="text-[10px] text-slate-400">Photos (JPG, PNG) or PDFs</span>
                <input
                  id="report-evidence"
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {selectedFiles.length > 0 && (
                <div className="mt-2 space-y-1">
                  {selectedFiles.map((f, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-2 rounded-lg bg-slate-50 text-xs border border-slate-200"
                    >
                      <span className="truncate max-w-xs text-slate-700">{f.name}</span>
                      <button
                        type="button"
                        onClick={() => removeFile(i)}
                        className="text-rose-500 hover:text-rose-700"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* STEP 3: Review & Submit */}
        {currentStep === 3 && (
          <div className="space-y-4">
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <div className="font-bold text-slate-800 border-b border-slate-200 pb-1.5">
                Summary Review
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Category:</span>
                <span className="font-semibold text-slate-800">{selectedCategory?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date & Time:</span>
                <span className="font-semibold text-slate-800">{form.incident_date} at {form.incident_time}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Location:</span>
                <span className="font-semibold text-slate-800 truncate max-w-xs">{form.incident_location}</span>
              </div>
              <div className="pt-2 border-t border-slate-200">
                <div className="text-slate-500 mb-1">Description:</div>
                <div className="text-slate-700 bg-white p-2.5 rounded-xl border border-slate-200 max-h-24 overflow-y-auto">
                  {form.description}
                </div>
              </div>
            </div>

            {/* Anonymous Toggle */}
            <div className="flex items-start gap-3 p-3.5 rounded-2xl bg-sky-50/70 border border-sky-100">
              <input
                type="checkbox"
                id="anon"
                checked={form.is_anonymous}
                onChange={(e) => setForm({ ...form, is_anonymous: e.target.checked })}
                className="mt-0.5 rounded text-sky-600 focus:ring-sky-500"
              />
              <label htmlFor="anon" className="text-xs cursor-pointer">
                <span className="font-bold text-slate-900 block">Report Anonymously</span>
                <span className="text-slate-500 text-[11px] block mt-0.5">
                  Your identity and contact info will not be attached to the police investigation record.
                </span>
              </label>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          {currentStep > 1 ? (
            <button
              type="button"
              onClick={() => setCurrentStep((prev) => prev - 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back
            </button>
          ) : (
            <div />
          )}

          {currentStep < 3 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs transition shadow-sm"
            >
              Next Step <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleSubmit}
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition shadow-sm disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {submitting ? 'Submitting...' : 'Submit Report'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { 
  Building2, 
  Phone, 
  Mail, 
  MapPin, 
  ShieldAlert, 
  Clock, 
  Send,
  AlertTriangle
} from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const ContactPage = () => {
  const { addToast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', precinct: 'Central', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    addToast('Message dispatched to departmental liaison desk.', 'success');
  };

  const stations = [
    {
      code: 'CPS-01',
      name: 'Central Metropolitan Station',
      address: '100 Government Plaza, Downtown Sector',
      phone: '+1 (555) 019-4001',
      email: 'central@crimeguard.org',
      jurisdiction: 'Downtown, Financial District, Waterfront Promenade',
      hours: '24/7 Operations Desk'
    },
    {
      code: 'MND-02',
      name: 'Metro North Division Precinct',
      address: '452 Elmridge Parkway, North Sector',
      phone: '+1 (555) 019-4002',
      email: 'north@crimeguard.org',
      jurisdiction: 'North Suburbs, Highgate Park, Highland Commercial Belt',
      hours: '24/7 Operations Desk'
    },
    {
      code: 'CCC-03',
      name: 'Cyber Crime & Special Cells',
      address: '88 Innovation Boulevard, Tech Park Tower B',
      phone: '+1 (555) 019-4003',
      email: 'cyber@crimeguard.org',
      jurisdiction: 'City-wide Cyber, Financial Frauds, Identity Theft',
      hours: '08:00 - 20:00 Daily'
    },
    {
      code: 'SHP-04',
      name: 'South Harbour Precinct',
      address: '12 Dockside Way, Maritime Quarter',
      phone: '+1 (555) 019-4004',
      email: 'harbour@crimeguard.org',
      jurisdiction: 'Port Terminals, Shipyards, South Coastal Belt',
      hours: '24/7 Operations Desk'
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
      {/* Title */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <span className="text-xs font-bold text-sky-600 tracking-wider uppercase">
          Jurisdictional Directory &amp; Support
        </span>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">
          Precincts &amp; Contact Liaison
        </h1>
        <p className="text-base text-slate-600 leading-relaxed">
          Locate your jurisdictional division or dispatch general non-emergency inquiries to our departmental team.
        </p>
      </div>

      {/* Precinct Directory Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {stations.map((st) => (
          <div
            key={st.code}
            className="bg-white p-7 rounded-3xl border border-slate-200/80 shadow-sm space-y-4 hover:shadow-md transition"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded-lg bg-sky-50 text-sky-700 border border-sky-200">
                {st.code}
              </span>
              <span className="text-xs text-slate-400 flex items-center gap-1 font-medium">
                <Clock className="w-3.5 h-3.5" /> {st.hours}
              </span>
            </div>

            <h3 className="text-lg font-bold text-slate-900">{st.name}</h3>

            <div className="space-y-2 text-xs text-slate-600">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <span>{st.address}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-sky-600 shrink-0" />
                <span className="font-semibold text-slate-800">{st.phone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-sky-600 shrink-0" />
                <span>{st.email}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 text-xs">
              <span className="text-slate-400 font-medium">Jurisdiction: </span>
              <span className="text-slate-700 font-medium">{st.jurisdiction}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Inquiry Form */}
      <div className="bg-white p-8 sm:p-12 rounded-3xl border border-slate-200/80 shadow-sm max-w-2xl mx-auto space-y-6">
        <div>
          <h3 className="text-xl font-bold text-slate-900">General Public Inquiry</h3>
          <p className="text-xs text-slate-500 mt-1">
            For filing formal crime complaints, please use the guided <span className="font-semibold text-sky-600">Report a Crime</span> workflow instead.
          </p>
        </div>

        {submitted ? (
          <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
            Thank you. Your inquiry has been logged with reference #INQ-{Math.floor(100000 + Math.random() * 900000)}. Our community liaison desk typically responds within 1 business day.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-700 mb-1">Your Full Name</label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  placeholder="e.g. Eleanor Vance"
                />
              </div>
              <div>
                <label htmlFor="contact-email" className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-precinct" className="block text-xs font-semibold text-slate-700 mb-1">Target Precinct</label>
              <select
                id="contact-precinct"
                value={form.precinct}
                onChange={(e) => setForm({ ...form, precinct: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <option value="Central">Central Metropolitan Station</option>
                <option value="North">Metro North Division Precinct</option>
                <option value="Cyber">Cyber Crime &amp; Special Cells</option>
                <option value="Harbour">South Harbour Precinct</option>
              </select>
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-semibold text-slate-700 mb-1">Inquiry Details</label>
              <textarea
                id="contact-message"
                required
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-sky-500"
                placeholder="Describe your non-emergency inquiry..."
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white font-bold text-sm shadow-sm transition flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" /> Send Inquiry
            </button>
          </form>
        )}
      </div>
    </div>
  );
};


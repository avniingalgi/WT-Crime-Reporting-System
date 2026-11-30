import React from 'react';
import { FolderLock, FileText, Image, Video, ShieldAlert } from 'lucide-react';

export const OfficerEvidencePage = () => {
  const sampleEvidence = [
    { id: 1, name: 'phishing_email_headers.pdf', type: 'document', caseRef: 'CR-2026-08192', size: '384 KB', date: '2026-10-10' },
    { id: 2, name: 'bank_statement_deduction.png', type: 'image', caseRef: 'CR-2026-08192', size: '720 KB', date: '2026-10-10' },
    { id: 3, name: 'broken_patio_latch.jpg', type: 'image', caseRef: 'CR-2026-04918', size: '1.4 MB', date: '2026-10-12' },
    { id: 4, name: 'surveillance_gray_sedan.mp4', type: 'video', caseRef: 'CR-2026-04918', size: '8.5 MB', date: '2026-10-14' },
    { id: 5, name: 'cctv_underpass_assault.mp4', type: 'video', caseRef: 'CR-2026-09331', size: '12.3 MB', date: '2026-10-15' },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Evidence Files &amp; Forensics Repository
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Archived digital evidence, photos, and CCTV surveillance samples linked to active dockets.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {sampleEvidence.map((ev) => (
          <div key={ev.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="p-2 rounded-xl bg-sky-50 text-sky-600">
                {ev.type === 'image' ? <Image className="w-5 h-5" /> : ev.type === 'video' ? <Video className="w-5 h-5" /> : <FileText className="w-5 h-5" />}
              </span>
              <span className="font-mono text-[10px] text-slate-400 font-bold uppercase">{ev.type}</span>
            </div>

            <div>
              <h4 className="font-bold text-xs text-slate-900 truncate">{ev.name}</h4>
              <p className="text-[11px] font-mono text-sky-600 font-semibold mt-0.5">{ev.caseRef}</p>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
              <span>{ev.size}</span>
              <span>{ev.date}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};


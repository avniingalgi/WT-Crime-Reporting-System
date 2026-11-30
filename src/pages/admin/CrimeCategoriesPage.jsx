import React, { useState, useEffect } from 'react';
import { Layers, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { api } from '../../services/api';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';

export const CrimeCategoriesPage = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      setLoading(true);
      try {
        const data = await api.categories.getAll();
        setCategories(data || []);
      } catch (e) {
        // Fallback
      } finally {
        setLoading(false);
      }
    };
    fetchCategories();
  }, []);

  return (
    <div className="space-y-6">
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">
          Crime Categories &amp; Severities
        </h1>
        <p className="text-xs text-slate-500 mt-0.5">
          Standardized incident classifications used for automated triage and routing.
        </p>
      </div>

      {loading ? (
        <LoadingSkeleton lines={6} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {categories.map((cat) => (
            <div key={cat.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                  {cat.code}
                </span>
                <span
                  className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                    cat.severity_level === 'critical'
                      ? 'bg-rose-100 text-rose-800'
                      : cat.severity_level === 'high'
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-blue-100 text-blue-800'
                  }`}
                >
                  {cat.severity_level}
                </span>
              </div>

              <h4 className="font-bold text-sm text-slate-900">{cat.name}</h4>
              <p className="text-xs text-slate-500 leading-relaxed">{cat.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};


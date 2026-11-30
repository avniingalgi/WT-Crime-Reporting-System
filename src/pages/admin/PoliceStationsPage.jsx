import React, { useState, useEffect } from 'react';
import { Building2, MapPin, Phone, Mail, Plus } from 'lucide-react';
import { api } from '../../services/api';
import { LoadingSkeleton } from '../../components/common/LoadingSkeleton';

export const PoliceStationsPage = () => {
  const [stations, setStations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStations = async () => {
      setLoading(true);
      try {
        const data = await api.stations.getAll();
        setStations(data || []);
      } catch (e) {
        // Fallback
      } finally {
        setLoading(false);
      }
    };
    fetchStations();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-200 gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">
            Police Stations &amp; Precincts
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Jurisdictional boundaries, command codes, and operations desks.
          </p>
        </div>
      </div>

      {loading ? (
        <LoadingSkeleton lines={6} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {stations.map((st) => (
            <div key={st.id} className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded bg-sky-50 text-sky-700 border border-sky-200">
                  {st.station_code}
                </span>
                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                  Active Precinct
                </span>
              </div>

              <div>
                <h3 className="font-bold text-base text-slate-900">{st.name}</h3>
                <p className="text-xs text-slate-500">{st.city}, {st.state || 'Metro State'}</p>
              </div>

              <div className="space-y-2 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <div className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                  <span>{st.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-sky-600 shrink-0" />
                  <span className="font-semibold text-slate-800">{st.contact_phone}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4 text-sky-600 shrink-0" />
                  <span>{st.contact_email}</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 text-xs">
                <span className="text-slate-400 font-medium">Jurisdictional Coverage: </span>
                <span className="text-slate-700 font-medium">{st.jurisdiction_area || 'Metropolitan Metro Sectors'}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};


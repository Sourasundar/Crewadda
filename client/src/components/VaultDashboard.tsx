import React, { useState } from 'react';
import { 
  FileText, ShieldCheck, Plus, Search, AlertTriangle, 
  Heart, Lock, Calendar, User, Building, Eye, Trash2, Key, CheckCircle2 
} from 'lucide-react';

interface RecordItem {
  id: string;
  title: string;
  category: string;
  date: string;
  doctorName?: string;
  facility?: string;
  isCriticalEmergency: boolean | number;
  encryptedPayload: string;
  fileOriginalName?: string;
}

interface VaultDashboardProps {
  user: any;
  records: RecordItem[];
  onOpenUpload: () => void;
  onSelectRecord: (record: RecordItem) => void;
  onDeleteRecord: (id: string) => void;
  onSwitchToEmergency: () => void;
}

export const VaultDashboard: React.FC<VaultDashboardProps> = ({
  user,
  records,
  onOpenUpload,
  onSelectRecord,
  onDeleteRecord,
  onSwitchToEmergency
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');

  const categories = ['All', 'Critical Triage', 'Lab', 'Imaging', 'Prescription', 'EHR'];

  const filteredRecords = records.filter((rec) => {
    const matchesSearch = rec.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (rec.doctorName && rec.doctorName.toLowerCase().includes(searchTerm.toLowerCase())) ||
                          (rec.facility && rec.facility.toLowerCase().includes(searchTerm.toLowerCase()));
    
    if (categoryFilter === 'All') return matchesSearch;
    if (categoryFilter === 'Critical Triage') return matchesSearch && (rec.isCriticalEmergency === 1 || rec.isCriticalEmergency === true);
    return matchesSearch && rec.category.toLowerCase() === categoryFilter.toLowerCase();
  });

  return (
    <div className="space-y-6">
      {/* Patient Emergency Header Profile Card */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900 via-slate-900/90 to-emerald-950/40 p-6 shadow-xl">
        <div className="absolute right-0 top-0 -mr-16 -mt-16 h-64 w-64 rounded-full bg-emerald-500/10 blur-3xl"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5" /> Client-Side Web Crypto Active
              </span>
              <span className="rounded-md bg-rose-500/10 px-2.5 py-1 text-xs font-semibold text-rose-400 border border-rose-500/20 flex items-center gap-1.5">
                <Heart className="h-3.5 w-3.5" /> Blood: {user?.bloodGroup || 'O Negative'}
              </span>
            </div>

            <div>
              <h1 className="text-2xl font-bold text-white tracking-tight">{user?.fullName || 'Patient Vault'}</h1>
              <p className="text-xs text-slate-400 mt-0.5">ID: {user?.id || 'usr_demo'} • Lifetime Medical Vault</p>
            </div>

            {/* Emergency Alerts & Allergies */}
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs">
              <div className="flex items-center gap-1.5 rounded-lg bg-rose-950/60 px-3 py-1.5 text-rose-300 border border-rose-800/50">
                <AlertTriangle className="h-4 w-4 text-rose-400 shrink-0" />
                <span><strong className="text-rose-200">Severe Allergies:</strong> {user?.allergies || 'Penicillin (Anaphylaxis), Latex'}</span>
              </div>

              <div className="flex items-center gap-1.5 rounded-lg bg-slate-800/60 px-3 py-1.5 text-slate-300 border border-slate-700/50">
                <span><strong>Chronic Conditions:</strong> {user?.chronicConditions || 'Type 1 Diabetes, Asthma'}</span>
              </div>
            </div>
          </div>

          {/* Action Card: Generate Emergency Pass */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              onClick={onSwitchToEmergency}
              className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 px-5 py-3 text-xs font-bold text-slate-950 shadow-lg shadow-amber-500/20 hover:from-amber-400 hover:to-amber-500 transition-all cursor-pointer"
            >
              <Key className="h-4 w-4 text-slate-950" />
              <span>Share Emergency LifeLine Pass</span>
            </button>

            <button
              onClick={onOpenUpload}
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-xs font-bold text-slate-950 shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition-all cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Upload Record</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 shadow-sm backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Total Medical Records</span>
            <FileText className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-white">{records.length}</p>
          <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
            <CheckCircle2 className="h-3 w-3 text-emerald-400" /> AES-256 Payload Storage
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 shadow-sm backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Critical ER Records</span>
            <AlertTriangle className="h-4 w-4 text-rose-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-rose-300">
            {records.filter(r => r.isCriticalEmergency).length}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">Include in 1-Click Triage Summary</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 shadow-sm backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Emergency Sharing</span>
            <Key className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-300">Ready</p>
          <p className="text-[11px] text-slate-500 mt-1">Ephemeral Passphrase Keys</p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 shadow-sm backdrop-blur-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Encryption Standard</span>
            <Lock className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-sky-300">AES-GCM</p>
          <p className="text-[11px] text-slate-500 mt-1">Web Crypto W3C Spec</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search records by title, doctor, or facility..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border border-slate-800 bg-slate-900/80 pl-10 pr-4 py-2.5 text-xs text-slate-200 placeholder-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                categoryFilter === cat
                  ? 'bg-slate-800 text-emerald-400 border border-slate-700 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Records List Grid */}
      {filteredRecords.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-12 text-center">
          <FileText className="mx-auto h-12 w-12 text-slate-600 mb-3" />
          <h3 className="text-sm font-semibold text-slate-300">No medical records found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {searchTerm || categoryFilter !== 'All' 
              ? 'Try adjusting your search query or category filter.'
              : 'Your vault is currently empty. Click "Upload Record" to store encrypted health reports.'}
          </p>
          <button
            onClick={onOpenUpload}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-emerald-500/10 px-4 py-2 text-xs font-semibold text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20"
          >
            <Plus className="h-4 w-4" /> Upload First Record
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredRecords.map((record) => (
            <div
              key={record.id}
              className="group relative overflow-hidden rounded-xl border border-slate-800 bg-slate-900/70 p-5 hover:border-emerald-500/50 hover:bg-slate-900 transition-all shadow-md flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <span className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold border ${
                      record.category === 'Lab' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                      record.category === 'Imaging' ? 'bg-purple-500/10 text-purple-400 border-purple-500/20' :
                      record.category === 'Prescription' ? 'bg-teal-500/10 text-teal-400 border-teal-500/20' :
                      'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    }`}>
                      {record.category}
                    </span>

                    {record.isCriticalEmergency ? (
                      <span className="rounded-lg bg-rose-500/10 px-2 py-0.5 text-[10px] font-bold text-rose-400 border border-rose-500/20 flex items-center gap-1">
                        <AlertTriangle className="h-3 w-3" /> Critical ER
                      </span>
                    ) : null}
                  </div>

                  <span className="flex items-center gap-1 text-[10px] text-emerald-400/90 font-mono bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-800/40">
                    <Lock className="h-3 w-3" /> Encrypted
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-white group-hover:text-emerald-300 transition-colors">
                    {record.title}
                  </h3>
                  <div className="mt-2 space-y-1 text-xs text-slate-400">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-slate-500" />
                      <span>{record.date}</span>
                    </div>
                    {record.doctorName && (
                      <div className="flex items-center gap-2">
                        <User className="h-3.5 w-3.5 text-slate-500" />
                        <span>{record.doctorName}</span>
                      </div>
                    )}
                    {record.facility && (
                      <div className="flex items-center gap-2">
                        <Building className="h-3.5 w-3.5 text-slate-500" />
                        <span>{record.facility}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-800/80 pt-3">
                <button
                  onClick={() => onSelectRecord(record)}
                  className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  <Eye className="h-4 w-4" />
                  <span>Decrypt & View</span>
                </button>

                <button
                  onClick={() => onDeleteRecord(record.id)}
                  title="Delete Record"
                  className="text-slate-500 hover:text-rose-400 p-1.5 rounded-lg hover:bg-rose-500/10 transition-all"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

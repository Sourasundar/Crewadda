import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Tooltip } from '../common/Tooltip';
import { 
  Eye, 
  EyeOff, 
  ShieldCheck, 
  Lock, 
  Sliders, 
  Check, 
  AlertCircle,
  FileCheck
} from 'lucide-react';

export function GranularPermissions() {
  const { records, handleToggleVisibility } = useAuth();

  const totalRecords = records.length;
  const visibleCount = records.filter(r => r.visibleInEmergency).length;
  const hiddenCount = totalRecords - visibleCount;

  return (
    <div className="space-y-6">
      
      {/* Overview Card */}
      <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Sliders className="w-5 h-5 text-blue-500" />
            <span>Granular Emergency Permission Controls</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-xl">
            Configure exactly which medical records are exposed when an emergency responder or doctor accesses your temporary link. Records toggled OFF will remain encrypted and hidden.
          </p>
        </div>

        <div className="flex items-center space-x-4 bg-slate-50 dark:bg-slate-800/60 p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 shrink-0 text-xs font-semibold">
          <div className="text-center px-3">
            <div className="text-lg font-black text-emerald-500">{visibleCount}</div>
            <div className="text-[10px] text-slate-400">Exposed in ER</div>
          </div>
          <div className="h-8 border-r border-slate-200 dark:border-slate-700" />
          <div className="text-center px-3">
            <div className="text-lg font-black text-amber-500">{hiddenCount}</div>
            <div className="text-[10px] text-slate-400">Encrypted & Hidden</div>
          </div>
        </div>
      </div>

      {/* Record Matrix Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 font-bold text-slate-900 dark:text-white text-sm flex items-center justify-between">
          <span>Individual Medical Record Visibility Matrix</span>
          <span className="text-xs font-normal text-slate-400">Changes apply instantly to active keys</span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {records.map(record => (
            <div
              key={record.id}
              className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
            >
              <div className="flex items-start space-x-3">
                <div className={`p-2.5 rounded-xl shrink-0 mt-0.5 ${
                  record.confidential 
                    ? 'bg-amber-500/10 text-amber-500' 
                    : 'bg-blue-500/10 text-blue-500'
                }`}>
                  {record.confidential ? <Lock className="w-4 h-4" /> : <FileCheck className="w-4 h-4" />}
                </div>

                <div>
                  <div className="flex items-center space-x-2">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                      {record.medicine}
                    </h4>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                      {record.category}
                    </span>
                    {record.confidential && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/10 text-rose-500 border border-rose-500/20">
                        Confidential
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    {record.title} • Prescribed by {record.prescribedBy} ({record.date})
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3 self-end sm:self-center">
                <span className={`text-xs font-semibold ${
                  record.visibleInEmergency 
                    ? 'text-emerald-600 dark:text-emerald-400' 
                    : 'text-amber-600 dark:text-amber-400'
                }`}>
                  {record.visibleInEmergency ? 'Visible in ER Link' : 'Hidden from ER Link'}
                </span>

                <button
                  onClick={() => handleToggleVisibility(record.id)}
                  className={`w-12 h-6 rounded-full transition-colors p-1 relative flex items-center ${
                    record.visibleInEmergency ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-slate-700'
                  }`}
                >
                  <div className={`w-4 h-4 rounded-full bg-white transition-transform ${
                    record.visibleInEmergency ? 'translate-x-6' : 'translate-x-0'
                  }`} />
                </button>
              </div>

            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

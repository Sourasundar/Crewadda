import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { MedicalRecordTimeline } from './MedicalRecordTimeline';
import { AccessControlPanel } from './AccessControlPanel';
import { GranularPermissions } from './GranularPermissions';
import { 
  ShieldCheck, 
  Key, 
  AlertTriangle, 
  PhoneCall, 
  HeartPulse, 
  FileText, 
  Lock, 
  Sliders, 
  RefreshCw,
  Plus,
  UserCheck
} from 'lucide-react';

export function PatientDashboard() {
  const { 
    profile, 
    records, 
    grants, 
    setIsShareModalOpen, 
    setIsAddRecordModalOpen, 
    handleResetData 
  } = useAuth();

  const [activeTab, setActiveTab] = useState('records'); // 'records' | 'access' | 'permissions'

  const activeGrantsCount = grants.filter(g => g.status === 'active').length;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 py-8 text-slate-900 dark:text-slate-100 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Patient Vitals & Security Banner */}
        <div className="relative p-6 sm:p-8 bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 text-white rounded-3xl shadow-2xl border border-slate-800 overflow-hidden">
          
          {/* Background Decorative Blur */}
          <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 w-60 h-60 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            
            {/* Patient Identifiers */}
            <div>
              <div className="flex items-center space-x-3 mb-2">
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-mono font-bold">
                  VAULT ID: #{profile.id}
                </span>
                <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 text-xs font-bold">
                  Blood Type: {profile.bloodGroup}
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                {profile.fullName}'s Lifetime Vault
              </h1>

              {/* Severe Allergy Pill */}
              <div className="flex flex-wrap items-center gap-2 mt-3 text-xs">
                <span className="font-bold text-rose-400 flex items-center space-x-1">
                  <AlertTriangle className="w-4 h-4 text-rose-500" />
                  <span>Severe Allergies:</span>
                </span>
                {profile.allergies.map((a, i) => (
                  <span key={i} className="px-2.5 py-0.5 rounded-lg bg-rose-500/20 text-rose-300 border border-rose-500/30 font-semibold">
                    {a.allergen} ({a.severity})
                  </span>
                ))}
              </div>
            </div>

            {/* Emergency Contact & Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              
              {/* Primary Contact Card */}
              <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700/80 text-xs">
                <div className="text-slate-400 font-medium flex items-center space-x-1 mb-0.5">
                  <PhoneCall className="w-3 h-3 text-emerald-400" />
                  <span>Emergency Contact ({profile.emergencyContacts[0].relation}):</span>
                </div>
                <div className="font-bold text-white text-sm">
                  {profile.emergencyContacts[0].name} • {profile.emergencyContacts[0].phone}
                </div>
              </div>

              {/* Emergency Share CTA */}
              <button
                onClick={() => setIsShareModalOpen(true)}
                className="px-6 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold rounded-2xl shadow-xl shadow-emerald-500/25 transition-all transform hover:-translate-y-0.5 flex items-center justify-center space-x-2 text-sm"
              >
                <Key className="w-4 h-4" />
                <span>Generate Emergency Link</span>
              </button>

            </div>

          </div>

          {/* Bottom Quick Stats Row */}
          <div className="mt-6 pt-6 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div>
              <span className="text-slate-400">Lifetime Records:</span>
              <div className="text-lg font-bold text-white">{records.length} Prescriptions</div>
            </div>
            <div>
              <span className="text-slate-400">Active Doctor Grants:</span>
              <div className="text-lg font-bold text-emerald-400">{activeGrantsCount} Active</div>
            </div>
            <div>
              <span className="text-slate-400">Encryption Method:</span>
              <div className="text-lg font-bold text-blue-400">AES-GCM 256-bit</div>
            </div>
            <div className="flex items-center justify-end">
              <button
                onClick={handleResetData}
                className="text-xs text-slate-400 hover:text-white flex items-center space-x-1 transition-colors"
                title="Reset sample records to default"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Reset Demo Vault</span>
              </button>
            </div>
          </div>

        </div>

        {/* Tab Navigation */}
        <div className="flex items-center space-x-2 border-b border-slate-200 dark:border-slate-800 pb-2 overflow-x-auto no-scrollbar">
          <button
            onClick={() => setActiveTab('records')}
            className={`flex items-center space-x-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'records'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>Lifetime Medical Record ({records.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('access')}
            className={`flex items-center space-x-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'access'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>Access Control Panel ({activeGrantsCount})</span>
          </button>

          <button
            onClick={() => setActiveTab('permissions')}
            className={`flex items-center space-x-2 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === 'permissions'
                ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Sliders className="w-4 h-4" />
            <span>Granular Permissions</span>
          </button>
        </div>

        {/* Tab Content Views */}
        <div>
          {activeTab === 'records' && <MedicalRecordTimeline />}
          {activeTab === 'access' && <AccessControlPanel />}
          {activeTab === 'permissions' && <GranularPermissions />}
        </div>

      </div>
    </div>
  );
}

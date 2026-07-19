import React from 'react';
import { ShieldCheck, Stethoscope, Key, FileText, Activity, LogOut, Lock } from 'lucide-react';

interface NavbarProps {
  user: any;
  activeTab: 'vault' | 'emergency' | 'audit' | 'doctor';
  setActiveTab: (tab: 'vault' | 'emergency' | 'audit' | 'doctor') => void;
  onLogout: () => void;
  onOpenAuth: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ user, activeTab, setActiveTab, onLogout, onOpenAuth }) => {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        {/* Brand Logo */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('vault')}>
          <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-0.5 shadow-lg shadow-emerald-500/20">
            <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-slate-950">
              <ShieldCheck className="h-6 w-6 text-emerald-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-bold tracking-tight text-white">Aegis<span className="text-emerald-400">Vault</span></span>
              <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
                AES-256-GCM
              </span>
            </div>
            <p className="text-[11px] text-slate-400">Cryptographic Lifetime Health Record Vault</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-slate-800">
          <button
            onClick={() => setActiveTab('vault')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'vault'
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>Health Vault</span>
          </button>

          <button
            onClick={() => setActiveTab('emergency')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'emergency'
                ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Key className="h-4 w-4 text-amber-400" />
            <span>Emergency LifeLine</span>
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'audit'
                ? 'bg-sky-500/15 text-sky-400 border border-sky-500/30 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Activity className="h-4 w-4" />
            <span>Security Audit Log</span>
          </button>

          <button
            onClick={() => setActiveTab('doctor')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
              activeTab === 'doctor'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm glow-rose'
                : 'text-rose-400/80 hover:text-rose-300 hover:bg-rose-950/30'
            }`}
          >
            <Stethoscope className="h-4 w-4" />
            <span>Doctor Emergency Portal</span>
          </button>
        </nav>

        {/* User Account / Auth Actions */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="hidden sm:block text-right">
                <p className="text-xs font-semibold text-slate-200">{user.fullName}</p>
                <p className="text-[10px] text-emerald-400 flex items-center justify-end gap-1">
                  <Lock className="h-2.5 w-2.5" /> Vault Active
                </p>
              </div>
              <button
                onClick={onLogout}
                title="Logout"
                className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 text-xs text-slate-400 hover:border-slate-700 hover:text-white transition-all"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 shadow-md shadow-emerald-500/20 transition-all"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Unlock Vault</span>
            </button>
          )}
        </div>
      </div>

      {/* Mobile Tab bar */}
      <div className="flex md:hidden border-t border-slate-800/80 bg-slate-950 px-2 py-1 justify-around text-xs">
        <button
          onClick={() => setActiveTab('vault')}
          className={`flex flex-col items-center gap-1 p-2 ${activeTab === 'vault' ? 'text-emerald-400' : 'text-slate-400'}`}
        >
          <FileText className="h-4 w-4" />
          <span>Vault</span>
        </button>
        <button
          onClick={() => setActiveTab('emergency')}
          className={`flex flex-col items-center gap-1 p-2 ${activeTab === 'emergency' ? 'text-amber-400' : 'text-slate-400'}`}
        >
          <Key className="h-4 w-4" />
          <span>Emergency</span>
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`flex flex-col items-center gap-1 p-2 ${activeTab === 'audit' ? 'text-sky-400' : 'text-slate-400'}`}
        >
          <Activity className="h-4 w-4" />
          <span>Audit</span>
        </button>
        <button
          onClick={() => setActiveTab('doctor')}
          className={`flex flex-col items-center gap-1 p-2 ${activeTab === 'doctor' ? 'text-rose-400' : 'text-slate-400'}`}
        >
          <Stethoscope className="h-4 w-4" />
          <span>Doctor ER</span>
        </button>
      </div>
    </header>
  );
};

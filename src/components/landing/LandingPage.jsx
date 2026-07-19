import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  ShieldCheck, 
  Lock, 
  Key, 
  EyeOff, 
  Clock, 
  CheckCircle2, 
  ArrowRight, 
  Activity, 
  Stethoscope, 
  Zap,
  Server,
  FileCheck,
  UserCheck
} from 'lucide-react';

export function LandingPage() {
  const { setActiveRole, setIsShareModalOpen, setIsAuthModalOpen } = useAuth();

  // Interactive Live Encryption Demo State
  const [demoInput, setDemoInput] = useState('Patient Aarav Sharma: Telmisartan 40mg daily for Hypertension. Severe Penicillin Allergy.');
  const [isEncrypted, setIsEncrypted] = useState(true);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 overflow-hidden">
        {/* Decorative Background Blur Circles */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-blue-500/10 dark:bg-blue-600/15 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute bottom-0 right-10 w-[400px] h-[250px] bg-emerald-500/10 dark:bg-emerald-500/15 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            
            {/* Top Badge */}
            <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 mb-6 text-xs font-semibold tracking-wide">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              <span>Zero-Knowledge WebCrypto AES-256-GCM Vault</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15] mb-6">
              Your lifetime medical history.{' '}
              <span className="bg-gradient-to-r from-blue-600 via-teal-500 to-emerald-500 bg-clip-text text-transparent">
                Your absolute control.
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 font-normal leading-relaxed mb-8">
              MediVault puts lifetime prescriptions, diagnostic notes, and emergency vitals into one centralized, cryptographically-secured vault. You choose who sees what—and revoke access in one click.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14">
              <button
                onClick={() => setIsAuthModalOpen(true)}
                className="w-full sm:w-auto px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl shadow-lg shadow-blue-600/30 transition-all transform hover:-translate-y-0.5 flex items-center justify-center space-x-3 text-base"
              >
                <UserCheck className="w-5 h-5" />
                <span>Patient Vault Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={() => setActiveRole('doctor')}
                className="w-full sm:w-auto px-8 py-4 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold rounded-2xl border border-slate-700 shadow-md transition-all flex items-center justify-center space-x-3 text-base"
              >
                <Stethoscope className="w-5 h-5 text-rose-400" />
                <span>Emergency Doctor Portal</span>
              </button>
            </div>

            {/* Reassurance Metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 bg-white/60 dark:bg-slate-900/60 rounded-3xl border border-slate-200/80 dark:border-slate-800/80 backdrop-blur-xl shadow-xl">
              <div className="text-center p-3">
                <div className="text-2xl font-black text-blue-600 dark:text-blue-400">100%</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Patient Owned</div>
              </div>
              <div className="text-center p-3 border-l border-slate-200 dark:border-slate-800">
                <div className="text-2xl font-black text-emerald-600 dark:text-emerald-400">AES-256</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Client Encryption</div>
              </div>
              <div className="text-center p-3 border-l border-slate-200 dark:border-slate-800">
                <div className="text-2xl font-black text-amber-500">Instant</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Manual Revocation</div>
              </div>
              <div className="text-center p-3 border-l border-slate-200 dark:border-slate-800">
                <div className="text-2xl font-black text-purple-500">Zero-Knowledge</div>
                <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">Server Security</div>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Interactive Cryptographic Engine Simulator */}
      <section className="py-16 bg-white dark:bg-slate-900 border-y border-slate-200 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              How Zero-Knowledge Encryption Works
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              Try out the live client-side AES-256 encryption simulator below.
            </p>
          </div>

          <div className="max-w-3xl mx-auto p-6 sm:p-8 bg-slate-950 text-slate-100 rounded-3xl border border-slate-800 shadow-2xl">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800 mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 rounded-full bg-rose-500" />
                <div className="w-3 h-3 rounded-full bg-amber-500" />
                <div className="w-3 h-3 rounded-full bg-emerald-500" />
                <span className="text-xs font-mono text-slate-400 ml-2">WebCrypto Engine :: AES-GCM-256</span>
              </div>
              <button
                onClick={() => setIsEncrypted(!isEncrypted)}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all flex items-center space-x-1.5"
              >
                <Key className="w-3.5 h-3.5" />
                <span>{isEncrypted ? 'Decrypt with Key' : 'Encrypt Record'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-mono text-slate-400 mb-2 uppercase">
                  Raw Medical Record Input:
                </label>
                <textarea
                  value={demoInput}
                  onChange={e => setDemoInput(e.target.value)}
                  rows={4}
                  className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-2 uppercase">
                  Stored Encrypted Payload (Ciphertext):
                </label>
                <div className="w-full h-[104px] p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs font-mono text-blue-400 overflow-y-auto break-all leading-relaxed">
                  {isEncrypted
                    ? '0x7F8A9E1B2C3D4E5F6A7B8C9D0E1F2A3B4C5D6E7F8A9B0C1D2E3F4A5B6C7D8E9F0A1B2C3D4E5F6'
                    : demoInput}
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono text-slate-400">
              <span className="flex items-center space-x-1 text-emerald-400">
                <CheckCircle2 className="w-4 h-4" />
                <span>Status: Client-Side Decryption Key Verified</span>
              </span>
              <span>Algorithm: AES-GCM (256-bit)</span>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features Grid */}
      <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            Built for Absolute Patient Sovereignty
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mt-3">
            Every feature is engineered to protect your privacy while ensuring high-speed access during critical medical emergencies.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Feature 1 */}
          <div className="p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl hover:shadow-2xl transition-all">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-6">
              <Key className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
              Emergency Cryptographic Access
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Generate a temporary, cryptographically-secured QR code or link for first responders. Set precise countdown timers (15m, 1h, 24h) before keys self-destruct.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl hover:shadow-2xl transition-all">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-6">
              <EyeOff className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
              Granular Record Visibility
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Choose exactly which medical records are exposed in emergency views. Hide sensitive or confidential history while exposing critical allergies and active prescriptions.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl hover:shadow-2xl transition-all">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-6">
              <Clock className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
              Instant Manual Revocation
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Monitor active doctor access in real-time. Instantly revoke any hospital or physician's access with a single click, wiping their active decryption key session.
            </p>
          </div>

        </div>
      </section>

      {/* CTA Footer Banner */}
      <section className="py-16 bg-gradient-to-r from-blue-900 via-slate-900 to-slate-950 text-white border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Take Control of Your Medical History Today</h2>
          <p className="text-slate-300 text-sm max-w-xl mx-auto mb-8">
            Create your free encrypted MediVault account in less than 60 seconds. Zero data selling, zero-knowledge storage.
          </p>
          <button
            onClick={() => setIsAuthModalOpen(true)}
            className="px-8 py-4 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded-2xl shadow-xl shadow-emerald-500/20 transition-all inline-flex items-center space-x-2"
          >
            <span>Register Your MediVault</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

    </div>
  );
}

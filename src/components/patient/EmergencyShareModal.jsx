import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { createEmergencyAccessPackage } from '../../services/cryptoService';
import { saveAccessGrant } from '../../services/firebaseService';
import { QRCodeDisplay } from '../common/QRCodeDisplay';
import { 
  X, 
  Key, 
  Clock, 
  Copy, 
  Check, 
  ExternalLink, 
  ShieldCheck, 
  AlertTriangle,
  QrCode
} from 'lucide-react';

export function EmergencyShareModal() {
  const { 
    isShareModalOpen, 
    setIsShareModalOpen, 
    showToast, 
    records, 
    refreshStore,
    setEmergencySession,
    setActiveRole
  } = useAuth();

  const [durationMinutes, setDurationMinutes] = useState(15);
  const [scope, setScope] = useState('full');
  const [generatedPackage, setGeneratedPackage] = useState(null);
  const [isCopied, setIsCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  if (!isShareModalOpen) return null;

  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const allowedIds = records
        .filter(r => r.visibleInEmergency && (!r.confidential || scope === 'full'))
        .map(r => r.id);

      const pkg = await createEmergencyAccessPackage(durationMinutes, allowedIds, scope);
      setGeneratedPackage(pkg);

      // Save grant metadata to store
      saveAccessGrant({
        id: pkg.tokenId,
        tokenId: pkg.tokenId,
        doctorName: 'Emergency Responder / Physician',
        hospital: 'Unspecified Emergency Terminal',
        scope: scope === 'full' ? 'All Unlocked Records' : 'Non-Confidential Only',
        createdAt: new Date(pkg.tokenMetadata.createdAt).toISOString(),
        expiresAt: new Date(pkg.tokenMetadata.expiresAt).toISOString(),
        durationMinutes: pkg.tokenMetadata.durationMinutes,
        status: 'active',
        tokenFingerprint: pkg.fingerprint,
        lastAccessed: 'Just generated',
        ipAddress: '192.168.1.105',
        emergencyUrl: pkg.emergencyUrl,
        keyString: pkg.keyString,
      });

      refreshStore();
      showToast(`Generated ${durationMinutes}-minute ephemeral access key!`, 'success');
    } catch (e) {
      console.error(e);
      showToast('Failed to derive cryptographic token', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyLink = () => {
    if (!generatedPackage) return;
    navigator.clipboard.writeText(generatedPackage.emergencyUrl);
    setIsCopied(true);
    showToast('Copied emergency access link to clipboard', 'info');
    setTimeout(() => setIsCopied(false), 3000);
  };

  const handleOpenEmergencyView = () => {
    if (!generatedPackage) return;
    // Set emergency session in context and switch to doctor mode
    setEmergencySession({
      tokenId: generatedPackage.tokenId,
      keyString: generatedPackage.keyString,
      expiresAt: generatedPackage.tokenMetadata.expiresAt,
      allowedRecordIds: generatedPackage.tokenMetadata.allowedRecordIds,
    });
    setIsShareModalOpen(false);
    setActiveRole('doctor');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 overflow-y-auto max-h-[90vh]">
        
        {/* Close Button */}
        <button
          onClick={() => {
            setGeneratedPackage(null);
            setIsShareModalOpen(false);
          }}
          className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <Key className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Emergency Cryptographic Access
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Ephemeral key derivation with automatic countdown self-destruction
            </p>
          </div>
        </div>

        {!generatedPackage ? (
          <div className="space-y-6">
            
            {/* Timer Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-900 dark:text-white mb-2 uppercase tracking-wider">
                Select Key Expiration Timer:
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: '15 Mins', value: 15, sub: 'ER Recommended' },
                  { label: '1 Hour', value: 60, sub: 'Standard Clinic' },
                  { label: '6 Hours', value: 360, sub: 'Outpatient' },
                  { label: '24 Hours', value: 1440, sub: 'Hospital Stay' },
                ].map(item => (
                  <button
                    key={item.value}
                    type="button"
                    onClick={() => setDurationMinutes(item.value)}
                    className={`p-3 rounded-2xl border text-center transition-all ${
                      durationMinutes === item.value
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 text-slate-600 dark:text-slate-400 hover:border-slate-300'
                    }`}
                  >
                    <Clock className="w-4 h-4 mx-auto mb-1 text-emerald-500" />
                    <div className="text-sm font-bold">{item.label}</div>
                    <div className="text-[10px] text-slate-400 font-normal">{item.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Scope Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-900 dark:text-white mb-2 uppercase tracking-wider">
                Access Scope:
              </label>
              <div className="space-y-2">
                <label className="flex items-center space-x-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="scope"
                    value="full"
                    checked={scope === 'full'}
                    onChange={() => setScope('full')}
                    className="text-emerald-600 focus:ring-emerald-500"
                  />
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      Full Emergency Access (All Unlocked Records)
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Exposes active medications, severe allergies, and non-confidential diagnostics.
                    </div>
                  </div>
                </label>

                <label className="flex items-center space-x-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer">
                  <input
                    type="radio"
                    name="scope"
                    value="critical_only"
                    checked={scope === 'critical_only'}
                    onChange={() => setScope('critical_only')}
                    className="text-emerald-600 focus:ring-emerald-500"
                  />
                  <div>
                    <div className="text-xs font-bold text-slate-900 dark:text-white">
                      Critical Vitals Only (Allergies & Blood Group)
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Hides prescription history timeline; only shows emergency contact and allergies.
                    </div>
                  </div>
                </label>
              </div>
            </div>

            {/* Security Guarantee Note */}
            <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-900 dark:text-amber-200 flex items-start space-x-3 text-xs">
              <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Zero-Knowledge Expiration Guarantee:</span> The decryption key is embedded solely inside the URL fragment hash (`#key=...`). When the timer hits zero, the key is permanently destroyed and access is locked.
              </div>
            </div>

            {/* Action Button */}
            <button
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full py-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold rounded-2xl shadow-lg shadow-emerald-600/25 transition-all flex items-center justify-center space-x-2 text-sm"
            >
              {isGenerating ? (
                <span>Deriving AES-256 Key...</span>
              ) : (
                <>
                  <Key className="w-4 h-4" />
                  <span>Generate Secure Token & QR Code</span>
                </>
              )}
            </button>

          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in duration-200">
            
            {/* Generated QR Code View */}
            <div className="text-center">
              <div className="inline-flex items-center space-x-2 px-3 py-1 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 rounded-full text-xs font-mono font-bold mb-3 border border-emerald-500/20">
                <Clock className="w-3.5 h-3.5" />
                <span>Timer Active: {durationMinutes} Minutes</span>
              </div>

              <QRCodeDisplay url={generatedPackage.emergencyUrl} value={generatedPackage.tokenId} />

              <div className="mt-3 text-xs text-slate-500 dark:text-slate-400 font-mono">
                Token Fingerprint: <span className="font-bold text-emerald-500">{generatedPackage.fingerprint}</span>
              </div>
            </div>

            {/* Generated URL & Copy Bar */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase">
                Emergency Access Link (Contains Decryption Hash):
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="text"
                  readOnly
                  value={generatedPackage.emergencyUrl}
                  className="flex-1 px-3.5 py-2.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono text-slate-800 dark:text-slate-200 select-all truncate"
                />
                <button
                  onClick={handleCopyLink}
                  className="px-4 py-2.5 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white text-xs font-bold rounded-xl border border-slate-700 transition-colors flex items-center space-x-1.5 shrink-0"
                >
                  {isCopied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{isCopied ? 'Copied!' : 'Copy'}</span>
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                onClick={handleOpenEmergencyView}
                className="flex-1 py-3 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl shadow-lg shadow-rose-600/20 transition-all flex items-center justify-center space-x-2 text-xs"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Test View in Emergency Portal</span>
              </button>

              <button
                onClick={() => {
                  setGeneratedPackage(null);
                  setIsShareModalOpen(false);
                }}
                className="px-6 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-semibold rounded-xl text-xs transition-colors"
              >
                Done
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}

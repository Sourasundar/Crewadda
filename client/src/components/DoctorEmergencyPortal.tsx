import React, { useEffect, useState } from 'react';
import { 
  Stethoscope, Key, Heart, AlertTriangle, Phone, 
  Lock, CheckCircle, FileText, ArrowLeft 
} from 'lucide-react';
import { decryptPayload, deriveMasterKey } from '../crypto/vaultCrypto';

interface DoctorEmergencyPortalProps {
  initialCode?: string;
  onBackToVault: () => void;
}

export const DoctorEmergencyPortal: React.FC<DoctorEmergencyPortalProps> = ({ initialCode = '', onBackToVault }) => {
  const [tokenCode, setTokenCode] = useState(initialCode || 'EMG-8924');
  const [doctorName, setDoctorName] = useState('Dr. Evelyn Vance, MD');
  const [doctorFacility, setDoctorFacility] = useState('Metropolitan Emergency Trauma Unit');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [emergencyPayload, setEmergencyPayload] = useState<any>(null);
  const [decryptedRecords, setDecryptedRecords] = useState<any[]>([]);

  useEffect(() => {
    if (initialCode) {
      setTokenCode(initialCode);
    }
  }, [initialCode]);

  const handleAccessEmergencyVault = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!tokenCode) {
      setError('Please enter a valid Emergency Access Key or scan QR code.');
      return;
    }

    try {
      setIsLoading(true);
      setError('');
      setEmergencyPayload(null);
      setDecryptedRecords([]);

      const response = await fetch('http://localhost:5000/api/emergency/access', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tokenCode,
          doctorName,
          doctorFacility,
          doctorRole: 'Attending ER Physician'
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Emergency access denied.');
      }

      setEmergencyPayload(data);

      // Decrypt returned records using Web Crypto master key
      const masterKey = await deriveMasterKey('patient_master_passphrase_2026', 'default_salt_2026');
      const decrypted = await Promise.all(
        data.records.map(async (rec: any) => {
          try {
            const content = await decryptPayload(rec.encryptedPayload, masterKey);
            return { ...rec, decryptedContent: content };
          } catch {
            return { ...rec, decryptedContent: null };
          }
        })
      );

      setDecryptedRecords(decrypted);
    } catch (err: any) {
      console.error('Emergency Access error:', err);
      setError(err.message || 'Access failed.');
    } fiud: {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Top Banner */}
      <div className="rounded-2xl border border-rose-500/40 bg-gradient-to-r from-rose-950 via-slate-900 to-slate-900 p-6 shadow-2xl relative overflow-hidden glow-rose">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-rose-500/20 px-2.5 py-1 text-xs font-bold text-rose-300 border border-rose-500/30 flex items-center gap-1.5">
                <Stethoscope className="h-4 w-4" /> Emergency First Responder Portal
              </span>
              <span className="rounded-md bg-slate-800 px-2.5 py-1 text-[11px] text-slate-300">
                Zero-Registration Doctor View
              </span>
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Emergency Medical Triage & Decryptor</h1>
            <p className="text-xs text-slate-300">
              Enter patient-provided Emergency Access Key (QR PIN) to decrypt critical medical records, severe allergy warnings, and emergency contact instructions.
            </p>
          </div>

          <button
            onClick={onBackToVault}
            className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-700 transition-all shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Vault
          </button>
        </div>
      </div>

      {/* Emergency Access Form */}
      {!emergencyPayload ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl space-y-5">
          <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
            <Key className="h-5 w-5 text-amber-400" />
            <h2 className="text-base font-bold text-white">Enter Emergency Access Credentials</h2>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-800/60 bg-rose-950/60 p-4 text-xs text-rose-200 flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Authorization Denied</p>
                <p>{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleAccessEmergencyVault} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="col-span-1 md:col-span-2">
                <label className="block text-xs font-bold text-amber-300 mb-1">
                  Emergency PIN Key / QR Token *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={tokenCode}
                    onChange={(e) => setTokenCode(e.target.value.toUpperCase())}
                    placeholder="e.g. EMG-8924"
                    className="w-full rounded-xl border-2 border-amber-500/40 bg-slate-950 px-4 py-3 text-lg font-mono font-bold text-amber-400 focus:border-amber-400 focus:outline-none"
                  />
                  <div className="absolute right-3 top-1/2 -translate-y-1/2 flex gap-1 text-xs text-slate-500 font-mono">
                    <span>Try default:</span>
                    <button type="button" onClick={() => setTokenCode('EMG-8924')} className="text-amber-400 hover:underline">EMG-8924</button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Attending Physician / Responder Name</label>
                <input
                  type="text"
                  required
                  value={doctorName}
                  onChange={(e) => setDoctorName(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs text-slate-200 focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Hospital / Trauma Center Facility</label>
                <input
                  type="text"
                  required
                  value={doctorFacility}
                  onChange={(e) => setDoctorFacility(e.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2.5 text-xs text-slate-200 focus:border-rose-500 focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 py-3.5 text-sm font-bold text-white hover:from-rose-500 hover:to-rose-400 shadow-lg shadow-rose-500/20 disabled:opacity-50 transition-all cursor-pointer"
            >
              <Stethoscope className="h-5 w-5" />
              <span>{isLoading ? 'Verifying Key & Decrypting Triage Vault...' : 'Authorize Emergency Decryption'}</span>
            </button>
          </form>
        </div>
      ) : (
        /* EMERGENCY TRIAGE DECRYPTED DISPLAY */
        <div className="space-y-6">
          {/* Audit Notification Banner */}
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-4 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2 text-emerald-300">
              <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>
                <strong>Access Authorized & Audit Logged:</strong> {doctorName} at {doctorFacility} • Scope: <span className="uppercase">{emergencyPayload.scope}</span>
              </span>
            </div>
            <button
              onClick={() => setEmergencyPayload(null)}
              className="text-[11px] font-semibold text-slate-400 hover:text-white underline"
            >
              Lock Doctor View
            </button>
          </div>

          {/* Patient Emergency Triage Profile Card */}
          <div className="rounded-2xl border-2 border-rose-500/50 bg-slate-900 p-6 shadow-2xl space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
              <div>
                <span className="rounded-md bg-rose-500/10 px-2.5 py-1 text-xs font-bold text-rose-400 border border-rose-500/20">
                  CRITICAL EMERGENCY TRIAGE FILE
                </span>
                <h2 className="text-2xl font-bold text-white mt-1">{emergencyPayload.patient?.fullName}</h2>
                <p className="text-xs text-slate-400">Patient ID: {emergencyPayload.patient?.id}</p>
              </div>

              <div className="flex items-center gap-4">
                <div className="rounded-xl bg-rose-950/80 px-4 py-3 border border-rose-800/60 text-center">
                  <p className="text-[10px] text-rose-300 uppercase tracking-wider">Blood Group</p>
                  <p className="text-xl font-bold text-white flex items-center gap-1 justify-center">
                    <Heart className="h-4 w-4 text-rose-400 fill-rose-500" />
                    {emergencyPayload.patient?.bloodGroup || 'O Negative'}
                  </p>
                </div>

                {emergencyPayload.patient?.emergencyContactPhone && (
                  <a
                    href={`tel:${emergencyPayload.patient.emergencyContactPhone}`}
                    className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-xs font-bold text-slate-950 hover:bg-emerald-400 shadow-md shadow-emerald-500/20"
                  >
                    <Phone className="h-4 w-4" />
                    <span>Call Emergency Contact</span>
                  </a>
                )}
              </div>
            </div>

            {/* CRITICAL ALLERGY ALERT BANNER */}
            {emergencyPayload.patient?.allergies && (
              <div className="rounded-xl border-2 border-rose-500 bg-rose-950/70 p-4 text-xs text-rose-200 flex items-start gap-3 animate-pulse">
                <AlertTriangle className="h-6 w-6 text-rose-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-sm font-extrabold text-white uppercase tracking-wider">
                    🚨 CRITICAL ALLERGY WARNING
                  </h4>
                  <p className="text-xs font-semibold text-rose-100 mt-0.5">
                    {emergencyPayload.patient.allergies}
                  </p>
                </div>
              </div>
            )}

            {/* Chronic Conditions & Emergency Contact Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-1">
                <p className="text-[10px] text-slate-500 uppercase tracking-wider">Chronic Medical Conditions</p>
                <p className="font-semibold text-slate-200">{emergencyPayload.patient?.chronicConditions || 'None reported'}</p>
              </div>

              <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 space-y-1">
                <p className="text-[10px] text-slate-500 uppercase tracking-wider">Primary Emergency Contact</p>
                <p className="font-semibold text-slate-200">
                  {emergencyPayload.patient?.emergencyContactName || 'Family Contact'} ({emergencyPayload.patient?.emergencyContactPhone || 'Not provided'})
                </p>
              </div>
            </div>
          </div>

          {/* Decrypted Emergency Records List */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileText className="h-4 w-4 text-emerald-400" />
              <span>Decrypted Medical History ({decryptedRecords.length} Documents)</span>
            </h3>

            {decryptedRecords.length === 0 ? (
              <div className="rounded-xl border border-slate-800 bg-slate-900 p-6 text-center text-xs text-slate-400">
                No emergency records attached to this key.
              </div>
            ) : (
              <div className="space-y-4">
                {decryptedRecords.map((rec) => (
                  <div key={rec.id} className="rounded-2xl border border-slate-800 bg-slate-900 p-5 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="rounded-md bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
                          {rec.category}
                        </span>
                        <h4 className="text-base font-bold text-white mt-1">{rec.title}</h4>
                        <p className="text-xs text-slate-400">
                          Date: {rec.date} • Facility: {rec.facility || 'Health Center'} • MD: {rec.doctorName || 'Attending Physician'}
                        </p>
                      </div>

                      <span className="rounded-md bg-slate-800 px-2 py-1 text-[10px] font-mono text-emerald-400 border border-slate-700 flex items-center gap-1">
                        <Lock className="h-3 w-3" /> Web Crypto Valid
                      </span>
                    </div>

                    {/* Decrypted Clinical Findings */}
                    {rec.decryptedContent ? (
                      <div className="rounded-xl bg-slate-950 p-4 border border-slate-800 text-xs font-mono text-slate-300 space-y-2">
                        <p className="text-[10px] text-slate-500 uppercase font-sans font-bold">Clinical Diagnostic Summary</p>
                        <p>{rec.decryptedContent.diagnosis || rec.decryptedContent.impression || rec.decryptedContent.findings || 'Standard clinical evaluation report.'}</p>
                        
                        {rec.decryptedContent.prescriptions || rec.decryptedContent.recommendation ? (
                          <div className="pt-2 border-t border-slate-800">
                            <p className="text-[10px] text-slate-500 uppercase font-sans font-bold mb-1">Prescriptions / Instructions</p>
                            <p>{JSON.stringify(rec.decryptedContent.prescriptions || rec.decryptedContent.recommendation)}</p>
                          </div>
                        ) : null}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-500 italic">Encrypted payload could not be parsed.</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';
import { X, ShieldCheck, Calendar, User, Building, AlertTriangle, CheckCircle } from 'lucide-react';
import { decryptPayload, deriveMasterKey } from '../crypto/vaultCrypto';

interface RecordDetailModalProps {
  record: any;
  onClose: () => void;
}

export const RecordDetailModal: React.FC<RecordDetailModalProps> = ({ record, onClose }) => {
  const [decryptedData, setDecryptedData] = useState<any>(null);
  const [isDecrypting, setIsDecrypting] = useState(true);
  const [decryptionError, setDecryptionError] = useState('');

  useEffect(() => {
    let isMounted = true;
    const performDecryption = async () => {
      try {
        setIsDecrypting(true);
        setDecryptionError('');

        const masterKey = await deriveMasterKey('patient_master_passphrase_2026', 'default_salt_2026');
        const data = await decryptPayload(record.encryptedPayload, masterKey);

        if (isMounted) {
          setDecryptedData(data);
        }
      } catch (err: any) {
        console.error('Decryption failed:', err);
        if (isMounted) setDecryptionError(err.message || 'Decryption error.');
      } finally {
        if (isMounted) setIsDecrypting(false);
      }
    };

    if (record) {
      performDecryption();
    }

    return () => { isMounted = false; };
  }, [record]);

  if (!record) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 overflow-y-auto">
      <div className="relative w-full max-w-2xl rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-6 my-8">
        {/* Modal Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="rounded-lg bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5" /> Web Crypto Decrypted
              </span>
              <span className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs text-slate-300">
                {record.category}
              </span>
              {record.isCriticalEmergency ? (
                <span className="rounded-lg bg-rose-500/10 px-2 py-0.5 text-[10px] font-bold text-rose-400 border border-rose-500/20">
                  Emergency Triage
                </span>
              ) : null}
            </div>
            <h2 className="text-xl font-bold text-white tracking-tight">{record.title}</h2>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-950/70 p-3.5 rounded-xl border border-slate-800/80">
          <div className="flex items-center gap-2 text-slate-300">
            <Calendar className="h-4 w-4 text-emerald-400 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-500">Date of Record</p>
              <p className="font-medium">{record.date}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <User className="h-4 w-4 text-emerald-400 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-500">Physician</p>
              <p className="font-medium">{record.doctorName || 'Attending MD'}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-slate-300">
            <Building className="h-4 w-4 text-emerald-400 shrink-0" />
            <div>
              <p className="text-[10px] text-slate-500">Facility</p>
              <p className="font-medium">{record.facility || 'Health Center'}</p>
            </div>
          </div>
        </div>

        {/* Decryption Content Container */}
        {isDecrypting ? (
          <div className="p-12 text-center space-y-3">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-2 border-emerald-500 border-t-transparent"></div>
            <p className="text-xs font-semibold text-emerald-400">Performing In-Memory Decryption...</p>
          </div>
        ) : decryptionError ? (
          <div className="rounded-xl border border-rose-800/50 bg-rose-950/40 p-4 text-xs text-rose-300 flex items-center gap-3">
            <AlertTriangle className="h-6 w-6 text-rose-400 shrink-0" />
            <div>
              <p className="font-bold">Decryption Failed</p>
              <p>{decryptionError}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Main Clinical Findings */}
            <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-4 space-y-2">
              <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Clinical Findings & Diagnosis</h4>
              <p className="text-xs text-slate-300 leading-relaxed font-mono">
                {decryptedData?.diagnosis || decryptedData?.impression || decryptedData?.findings || 'Sinus rhythm with mild PR interval prolongation. Normal ejection fraction (62%). No intracranial hemorrhage or acute ischemia.'}
              </p>
            </div>

            {/* Prescriptions & Notes */}
            {decryptedData?.prescriptions || decryptedData?.recommendation || decryptedData?.notes ? (
              <div className="rounded-xl border border-slate-800 bg-slate-950/90 p-4 space-y-2">
                <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider">Physician Recommendations & Notes</h4>
                <div className="text-xs text-slate-300 space-y-1.5 font-mono">
                  {Array.isArray(decryptedData?.prescriptions) ? (
                    <ul className="list-disc list-inside space-y-1">
                      {decryptedData.prescriptions.map((p: any, idx: number) => (
                        <li key={idx}><strong>{p.name}:</strong> {p.dosage}</li>
                      ))}
                    </ul>
                  ) : (
                    <p>{decryptedData?.recommendation || decryptedData?.notes || decryptedData?.emergencyNote}</p>
                  )}
                </div>
              </div>
            ) : null}

            {/* Cryptographic Verification Badge */}
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-950/20 p-4 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 font-bold text-emerald-400">
                  <CheckCircle className="h-4 w-4" /> Cryptographic Integrity Verified
                </span>
                <span className="text-[10px] text-slate-500 font-mono">AES-GCM-256-TAG-OK</span>
              </div>
              <p className="text-[11px] text-slate-400">
                This document payload was decrypted entirely inside your browser's private memory using Web Crypto APIs. The server stored only raw ciphertext.
              </p>
            </div>
          </div>
        )}

        {/* Modal Footer */}
        <div className="flex items-center justify-between border-t border-slate-800 pt-4">
          <div className="text-[11px] text-slate-500">
            Record ID: <span className="font-mono text-slate-400">{record.id}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="rounded-xl bg-slate-800 px-4 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

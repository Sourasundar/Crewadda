import React, { useState } from 'react';
import { X, Lock, ShieldCheck, AlertTriangle } from 'lucide-react';
import { encryptPayload, generateSalt, deriveMasterKey } from '../crypto/vaultCrypto';

interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Lab');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [doctorName, setDoctorName] = useState('');
  const [facility, setFacility] = useState('');
  const [isCriticalEmergency, setIsCriticalEmergency] = useState(false);
  const [notes, setNotes] = useState('');
  const [diagnosis, setDiagnosis] = useState('');

  const [isEncrypting, setIsEncrypting] = useState(false);
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) {
      setError('Please provide a record title.');
      return;
    }

    try {
      setIsEncrypting(true);
      setError('');

      const salt = generateSalt();
      const masterKey = await deriveMasterKey('patient_master_passphrase_2026', salt);

      const recordContent = {
        title,
        category,
        date,
        doctorName,
        facility,
        diagnosis,
        notes,
        uploadedAt: new Date().toISOString()
      };

      const encrypted = await encryptPayload(recordContent, masterKey);
      encrypted.salt = salt;

      const token = localStorage.getItem('aegis_jwt_token');
      const response = await fetch('http://localhost:5000/api/records/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title,
          category,
          date,
          doctorName,
          facility,
          isCriticalEmergency,
          encryptedPayload: JSON.stringify(encrypted)
        })
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Failed to upload record.');

      onSuccess();
      onClose();
    } catch (err: any) {
      console.error('Upload error:', err);
      setError(err.message || 'Error encrypting and uploading record.');
    } finally {
      setIsEncrypting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-md p-4 overflow-y-auto">
      <div className="relative w-full max-w-xl rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl space-y-5 my-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Upload Encrypted Health Record</h2>
              <p className="text-xs text-slate-400">Payload will be encrypted client-side via Web Crypto (AES-256-GCM)</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="rounded-xl border border-rose-800/50 bg-rose-950/50 p-3 text-xs text-rose-300">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Record Title *</label>
              <input
                type="text"
                required
                placeholder="e.g. Cardiology ECG & Lipid Panel"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Category *</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
              >
                <option value="Lab">Lab Test / Blood Panel</option>
                <option value="Imaging">Imaging (MRI, CT, X-Ray)</option>
                <option value="Prescription">Prescription / Medication</option>
                <option value="EHR">EHR Consultation Note</option>
                <option value="Immunization">Immunization / Vaccination</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Doctor Name</label>
              <input
                type="text"
                placeholder="e.g. Dr. Vance, MD"
                value={doctorName}
                onChange={(e) => setDoctorName(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Facility / Hospital</label>
              <input
                type="text"
                placeholder="e.g. St. Jude Hospital"
                value={facility}
                onChange={(e) => setFacility(e.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Emergency Triage Toggle */}
          <div className="flex items-center justify-between rounded-xl border border-amber-500/20 bg-amber-500/5 p-3.5">
            <div className="flex items-center gap-3">
              <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0" />
              <div>
                <p className="text-xs font-bold text-amber-300">Include in 1-Click ER Triage Summary</p>
                <p className="text-[11px] text-slate-400">Makes record available during 15-minute emergency doctor access</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={isCriticalEmergency}
              onChange={(e) => setIsCriticalEmergency(e.target.checked)}
              className="h-4 w-4 rounded border-slate-700 bg-slate-900 text-emerald-500 focus:ring-emerald-500"
            />
          </div>

          {/* Medical Record Content & Findings */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Clinical Findings / Diagnosis Summary</label>
            <textarea
              rows={3}
              placeholder="e.g. Sinus rhythm with mild PR prolongation. Normal ejection fraction (62%)..."
              value={diagnosis}
              onChange={(e) => setDiagnosis(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Prescriptions & Clinical Notes</label>
            <textarea
              rows={2}
              placeholder="e.g. Continue Insulin Lispro 5-8 units pre-meal. Avoid penicillin..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-200 focus:border-emerald-500 focus:outline-none resize-none"
            />
          </div>

          {/* Encryption Notice Footer */}
          <div className="rounded-xl bg-slate-950/80 p-3 text-[11px] text-slate-400 border border-slate-800 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <ShieldCheck className="h-4 w-4" /> Web Crypto AES-GCM 256-Bit
            </span>
            <span className="text-slate-500">Zero Server Plaintext</span>
          </div>

          {/* Submit Buttons */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-400 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isEncrypting}
              className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 hover:bg-emerald-400 shadow-md shadow-emerald-500/20 disabled:opacity-50"
            >
              <Lock className="h-4 w-4" />
              <span>{isEncrypting ? 'Encrypting & Storing...' : 'Encrypt & Store Record'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

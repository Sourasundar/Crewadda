import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { X, ShieldCheck, PlusCircle, Lock, Calendar, User, Building } from 'lucide-react';

export function AddRecordModal() {
  const { isAddRecordModalOpen, setIsAddRecordModalOpen, handleAddRecord } = useAuth();

  const [title, setTitle] = useState('');
  const [medicine, setMedicine] = useState('');
  const [category, setCategory] = useState('Cardiology');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState('');
  const [duration, setDuration] = useState('');
  const [prescribedBy, setPrescribedBy] = useState('');
  const [facility, setFacility] = useState('');
  const [notes, setNotes] = useState('');
  const [confidential, setConfidential] = useState(false);
  const [visibleInEmergency, setVisibleInEmergency] = useState(true);

  if (!isAddRecordModalOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title || !medicine) return;

    handleAddRecord({
      title,
      medicine,
      category,
      dosage,
      frequency,
      duration,
      prescribedBy: prescribedBy || 'Dr. Rajesh Gupta, MD',
      facility: facility || 'Apollo Gleneagles Hospital',
      notes,
      confidential,
      visibleInEmergency: confidential ? false : visibleInEmergency,
    });

    // Reset Form
    setTitle('');
    setMedicine('');
    setDosage('');
    setFrequency('');
    setDuration('');
    setNotes('');
    setIsAddRecordModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 overflow-y-auto max-h-[90vh]">
        
        {/* Close Button */}
        <button
          onClick={() => setIsAddRecordModalOpen(false)}
          className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
            <PlusCircle className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Add Lifetime Medical Record
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Payload is automatically encrypted with AES-256 before storage
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Record Title / Condition *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="e.g. Hypertension Checkup & Lisinopril"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Prescribed Medicine *
              </label>
              <input
                type="text"
                required
                value={medicine}
                onChange={e => setMedicine(e.target.value)}
                placeholder="e.g. Lisinopril 10mg"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Cardiology">Cardiology</option>
                <option value="Pulmonology">Pulmonology</option>
                <option value="Orthopedics">Orthopedics</option>
                <option value="Endocrinology">Endocrinology</option>
                <option value="General Medicine">General Medicine</option>
                <option value="Neurology">Neurology</option>
                <option value="Confidential">Confidential</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Dosage
              </label>
              <input
                type="text"
                value={dosage}
                onChange={e => setDosage(e.target.value)}
                placeholder="10mg"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Frequency & Duration
              </label>
              <input
                type="text"
                value={frequency}
                onChange={e => setFrequency(e.target.value)}
                placeholder="Once Daily (90 Days)"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Diagnosing Doctor / Physician
              </label>
              <input
                type="text"
                value={prescribedBy}
                onChange={e => setPrescribedBy(e.target.value)}
                placeholder="Dr. Sarah Jenkins, MD"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Facility / Hospital
              </label>
              <input
                type="text"
                value={facility}
                onChange={e => setFacility(e.target.value)}
                placeholder="St. Jude Heart Center"
                className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
              Physician Notes & Instructions
            </label>
            <textarea
              rows={3}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Add specific instructions, blood test notes, or refill warnings..."
              className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Granular Emergency Permissions */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  Visible in Emergency Responders Link?
                </span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Allows doctors to view this record during active emergency access sessions.
                </p>
              </div>
              <input
                type="checkbox"
                checked={visibleInEmergency}
                onChange={e => setVisibleInEmergency(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
            </div>

            <div className="flex items-center justify-between border-t border-slate-200 dark:border-slate-700 pt-3">
              <div>
                <span className="text-xs font-bold text-slate-900 dark:text-white">
                  Mark as Confidential Record?
                </span>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Hides record from all standard emergency links unless explicitly authorized.
                </p>
              </div>
              <input
                type="checkbox"
                checked={confidential}
                onChange={e => setConfidential(e.target.checked)}
                className="w-4 h-4 text-amber-600 rounded focus:ring-amber-500"
              />
            </div>
          </div>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-600/25 transition-all flex items-center justify-center space-x-2"
            >
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
              <span>Encrypt & Add to Vault</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { 
  Stethoscope, 
  Clock, 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  PhoneCall, 
  Lock, 
  Pill, 
  FileText, 
  User, 
  Building,
  Key,
  Plus,
  ShieldCheck
} from 'lucide-react';

export function EmergencyDoctorView() {
  const { 
    profile, 
    records, 
    emergencySession, 
    setActiveRole, 
    showToast 
  } = useAuth();

  // Expiration calculation
  const defaultDurationMs = 15 * 60 * 1000;
  const initialTargetTime = emergencySession?.expiresAt 
    ? emergencySession.expiresAt 
    : Date.now() + defaultDurationMs;

  const [timeLeftMs, setTimeLeftMs] = useState(() => Math.max(0, initialTargetTime - Date.now()));
  const [isExpired, setIsExpired] = useState(false);
  const [doctorNotes, setDoctorNotes] = useState([]);
  const [newNoteInput, setNewNoteInput] = useState('');

  // Live Countdown Timer Effect
  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = Math.max(0, initialTargetTime - Date.now());
      setTimeLeftMs(remaining);

      if (remaining <= 0) {
        setIsExpired(true);
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [initialTargetTime]);

  // Format Timer mm:ss
  const formatTime = (ms) => {
    const totalSeconds = Math.floor(ms / 1000);
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  // Filter allowed records based on emergencySession or general granular visibility
  const allowedRecords = records.filter(record => {
    if (!record.visibleInEmergency) return false;
    if (emergencySession?.allowedRecordIds) {
      return emergencySession.allowedRecordIds.includes(record.id);
    }
    return !record.confidential;
  });

  const hiddenCount = records.length - allowedRecords.length;

  const handleAddDoctorNote = (e) => {
    e.preventDefault();
    if (!newNoteInput.trim()) return;

    setDoctorNotes(prev => [
      {
        id: Date.now(),
        text: newNoteInput,
        timestamp: new Date().toLocaleTimeString(),
        doctor: 'Dr. Ananya Sen (ER Duty Officer)',
      },
      ...prev,
    ]);
    setNewNoteInput('');
    showToast('Recorded emergency clinical note', 'success');
  };

  // Auto-Destruction Lock Screen if Expired
  if (isExpired) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-6 text-center">
        <div className="max-w-md w-full p-8 bg-slate-900 rounded-3xl border border-rose-500/40 shadow-2xl space-y-4">
          <div className="w-16 h-16 rounded-full bg-rose-500/20 text-rose-500 flex items-center justify-center mx-auto border border-rose-500/30 animate-pulse">
            <Lock className="w-8 h-8" />
          </div>

          <h2 className="text-2xl font-black text-rose-400">
            Emergency Access Token Expired
          </h2>

          <p className="text-xs text-slate-300 leading-relaxed">
            The temporary cryptographic key for patient <span className="font-bold text-white">{profile.fullName}</span> has expired and been automatically purged from memory.
          </p>

          <div className="p-3 bg-slate-950 rounded-xl text-left font-mono text-[11px] text-slate-400 border border-slate-800 space-y-1">
            <div>Status: AES-256 Key Destroyed</div>
            <div>Decryption Session: Closed</div>
            <div>Audit Event ID: #EVT-90812</div>
          </div>

          <button
            onClick={() => setActiveRole('patient')}
            className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl transition-all"
          >
            Return to Patient Vault
          </button>
        </div>
      </div>
    );
  }

  const isWarningTime = timeLeftMs <= 3 * 60 * 1000; // < 3 mins warning

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 transition-colors pb-16">
      
      {/* Persistent Emergency Countdown Timer Top Band */}
      <div className={`sticky top-16 z-30 px-4 py-3 transition-colors ${
        isWarningTime
          ? 'bg-gradient-to-r from-rose-900 via-amber-900 to-rose-900 border-b border-rose-500/50 text-white animate-pulse'
          : 'bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 border-b border-rose-900/60 text-white'
      }`}>
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-bold">
          
          <div className="flex items-center space-x-2">
            <div className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
            <span className="text-rose-300 uppercase tracking-wider font-extrabold">
              READ-ONLY EMERGENCY RESPONDER INTERFACE
            </span>
          </div>

          {/* Countdown Clock Display */}
          <div className="flex items-center space-x-3 bg-slate-950/80 px-4 py-1.5 rounded-full border border-rose-500/30">
            <Clock className="w-4 h-4 text-rose-400" />
            <span>SESSION EXPIRES IN:</span>
            <span className="font-mono text-base font-black text-rose-400">
              {formatTime(timeLeftMs)}
            </span>
          </div>

          <div className="flex items-center space-x-2 text-slate-300">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="font-mono">AES-256 Decrypted Payload</span>
          </div>

        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 space-y-8">
        
        {/* Critical Vitals Banner */}
        <div className="p-6 sm:p-8 bg-slate-900 rounded-3xl border border-slate-800 shadow-2xl space-y-6">
          
          {/* Patient Top Line */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
            <div>
              <div className="text-xs text-slate-400 font-mono">PATIENT IDENTIFIER</div>
              <h1 className="text-3xl font-extrabold text-white mt-0.5">{profile.fullName}</h1>
              <div className="text-xs text-slate-400 mt-1">
                DOB: {profile.dob} ({new Date().getFullYear() - (profile.dob ? new Date(profile.dob).getFullYear() : 1992)} Yrs) • Gender: {profile.gender}
              </div>
            </div>

            {/* Blood Type Badge */}
            <div className="flex items-center space-x-4">
              <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-center min-w-[110px]">
                <div className="text-[10px] text-rose-400 font-bold uppercase tracking-wider">Blood Type</div>
                <div className="text-3xl font-black text-rose-500">{profile.bloodGroup}</div>
              </div>
            </div>
          </div>

          {/* Critical Highlights Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Severe Allergies (RED ALERT) */}
            <div className="p-5 bg-rose-950/40 rounded-2xl border border-rose-800/60 space-y-2">
              <div className="flex items-center space-x-2 text-rose-400 font-bold text-xs uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                <span>Severe Allergies & Contraindications</span>
              </div>
              <div className="space-y-1.5 pt-1">
                {profile.allergies.map((a, i) => (
                  <div key={i} className="p-2 bg-rose-900/40 rounded-xl text-xs font-semibold text-rose-200 border border-rose-800/40">
                    <div>{a.allergen} — <span className="font-bold text-rose-400">{a.severity}</span></div>
                    <div className="text-[10px] text-rose-300 font-normal">{a.notes}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Chronic Conditions */}
            <div className="p-5 bg-slate-800/60 rounded-2xl border border-slate-700/60 space-y-2">
              <div className="flex items-center space-x-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
                <Stethoscope className="w-4 h-4 text-amber-500" />
                <span>Known Chronic Conditions</span>
              </div>
              <div className="space-y-1.5 pt-1">
                {profile.chronicConditions.map((c, i) => (
                  <div key={i} className="p-2 bg-slate-800 rounded-xl text-xs text-slate-200 flex justify-between">
                    <span className="font-semibold">{c.condition}</span>
                    <span className="text-[10px] text-slate-400">{c.status}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Primary Emergency Contacts */}
            <div className="p-5 bg-slate-800/60 rounded-2xl border border-slate-700/60 space-y-2">
              <div className="flex items-center space-x-2 text-emerald-400 font-bold text-xs uppercase tracking-wider">
                <PhoneCall className="w-4 h-4 text-emerald-500" />
                <span>Emergency Contact Numbers</span>
              </div>
              <div className="space-y-1.5 pt-1">
                {profile.emergencyContacts.map((contact, i) => (
                  <div key={i} className="p-2 bg-slate-800 rounded-xl text-xs flex items-center justify-between">
                    <div>
                      <div className="font-bold text-white">{contact.name}</div>
                      <div className="text-[10px] text-slate-400">{contact.relation}</div>
                    </div>
                    <a
                      href={`tel:${contact.phone}`}
                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg text-[11px] transition-colors"
                    >
                      Call
                    </a>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>

        {/* Decrypted Active Medications Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center space-x-2">
                <Pill className="w-5 h-5 text-emerald-400" />
                <span>Decrypted Active Medical Records</span>
              </h2>
              <p className="text-xs text-slate-400">
                Filtered strictly by patient's granular emergency permissions.
              </p>
            </div>

            {hiddenCount > 0 && (
              <span className="px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full text-xs font-semibold">
                {hiddenCount} Confidential Record(s) Omitted by Patient
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {allowedRecords.map(record => (
              <div
                key={record.id}
                className="p-6 bg-slate-900 rounded-3xl border border-slate-800 shadow-md space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="px-2.5 py-1 rounded-lg bg-blue-500/10 text-blue-400 text-[10px] font-bold uppercase tracking-wider">
                    {record.category}
                  </span>
                  <span className="text-xs font-mono text-slate-400">{record.date}</span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-white">{record.title}</h3>
                  <div className="text-sm font-bold text-emerald-400 mt-1">{record.medicine}</div>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl text-xs space-y-1 font-mono text-slate-300">
                  <div>Dosage: <span className="text-white font-bold">{record.dosage}</span></div>
                  <div>Frequency: <span>{record.frequency}</span></div>
                  <div>Duration: <span>{record.duration}</span></div>
                </div>

                <div className="text-xs text-slate-400 flex items-center justify-between pt-2 border-t border-slate-800/80">
                  <span>Prescribed by: {record.prescribedBy}</span>
                  <span className="font-mono text-[10px] text-slate-500">{record.facility}</span>
                </div>

                {record.notes && (
                  <p className="text-xs text-slate-400 italic bg-slate-950/50 p-2.5 rounded-lg">
                    "{record.notes}"
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Emergency Action & Clinical Notes Logger */}
        <div className="p-6 bg-slate-900 rounded-3xl border border-slate-800 space-y-4">
          <h3 className="text-base font-bold text-white flex items-center space-x-2">
            <FileText className="w-5 h-5 text-blue-400" />
            <span>Responder Action & Clinical Notes Log</span>
          </h3>

          <form onSubmit={handleAddDoctorNote} className="flex gap-3">
            <input
              type="text"
              value={newNoteInput}
              onChange={e => setNewNoteInput(e.target.value)}
              placeholder="Record administered triage meds, IV fluids, or responder actions..."
              className="flex-1 px-4 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl transition-colors flex items-center space-x-1"
            >
              <Plus className="w-4 h-4" />
              <span>Log Note</span>
            </button>
          </form>

          {doctorNotes.length > 0 && (
            <div className="space-y-2 pt-2">
              {doctorNotes.map(note => (
                <div key={note.id} className="p-3 bg-slate-950 rounded-xl text-xs border border-slate-800 flex justify-between items-start">
                  <div>
                    <span className="font-bold text-blue-400">{note.doctor}: </span>
                    <span className="text-slate-200">{note.text}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">{note.timestamp}</span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

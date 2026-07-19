import { useEffect, useState } from 'react';
import { Navbar } from './components/Navbar';
import { VaultDashboard } from './components/VaultDashboard';
import { EmergencyCenter } from './components/EmergencyCenter';
import { DoctorEmergencyPortal } from './components/DoctorEmergencyPortal';
import { SecurityAuditLog } from './components/SecurityAuditLog';
import { UploadModal } from './components/UploadModal';
import { RecordDetailModal } from './components/RecordDetailModal';
import { AuthModal } from './components/AuthModal';
import { ShieldCheck, Lock, Sparkles } from 'lucide-react';

export function App() {
  const [user, setUser] = useState<any>(null);
  const [records, setRecords] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'vault' | 'emergency' | 'audit' | 'doctor'>('vault');

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any>(null);
  const [doctorInitialCode, setDoctorInitialCode] = useState('EMG-8924');

  // Check URL params for emergency keys or auto-doctor view
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const key = params.get('emergency_key') || params.get('key');
    if (key) {
      setDoctorInitialCode(key.toUpperCase());
      setActiveTab('doctor');
    }
  }, []);

  // Fetch Patient Records
  const fetchRecords = async () => {
    const token = localStorage.getItem('aegis_jwt_token');
    if (!token) return;

    try {
      const res = await fetch('http://localhost:5000/api/records', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setRecords(data.records || []);
      }
    } catch (err) {
      console.error('Error fetching records:', err);
    }
  };

  // Auto-login default demo user on first render if no token exists
  useEffect(() => {
    const autoInitializeDemo = async () => {
      const token = localStorage.getItem('aegis_jwt_token');
      if (token) {
        setUser({
          id: 'usr_demo_001',
          fullName: 'Alex J. Mercer',
          email: 'patient@aegisvault.org',
          bloodGroup: 'O Negative',
          allergies: 'Penicillin (Anaphylaxis risk), Latex',
          chronicConditions: 'Type 1 Diabetes Mellitus, Mild Asthma'
        });
        fetchRecords();
      } else {
        try {
          const res = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'patient@aegisvault.org', password: 'Password123!' })
          });
          const data = await res.json();
          if (res.ok) {
            localStorage.setItem('aegis_jwt_token', data.token);
            setUser(data.user);
            fetchRecords();
          }
        } catch (err) {
          console.error('Auto login fallback:', err);
        }
      }
    };

    autoInitializeDemo();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('aegis_jwt_token');
    setUser(null);
    setRecords([]);
    setIsAuthOpen(true);
  };

  const handleDeleteRecord = async (id: string) => {
    const token = localStorage.getItem('aegis_jwt_token');
    try {
      const res = await fetch(`http://localhost:5000/api/records/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        fetchRecords();
      }
    } catch (err) {
      console.error('Error deleting record:', err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between">
      <div>
        <Navbar
          user={user}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onLogout={handleLogout}
          onOpenAuth={() => setIsAuthOpen(true)}
        />

        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          {activeTab === 'vault' && (
            <VaultDashboard
              user={user}
              records={records}
              onOpenUpload={() => setIsUploadOpen(true)}
              onSelectRecord={(rec) => setSelectedRecord(rec)}
              onDeleteRecord={handleDeleteRecord}
              onSwitchToEmergency={() => setActiveTab('emergency')}
            />
          )}

          {activeTab === 'emergency' && (
            <EmergencyCenter
              user={user}
              onSwitchToDoctorPortal={(code) => {
                setDoctorInitialCode(code);
                setActiveTab('doctor');
              }}
            />
          )}

          {activeTab === 'doctor' && (
            <DoctorEmergencyPortal
              initialCode={doctorInitialCode}
              onBackToVault={() => setActiveTab('vault')}
            />
          )}

          {activeTab === 'audit' && <SecurityAuditLog />}
        </main>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950/90 py-6 mt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span className="font-semibold text-slate-300">AegisVault Cryptographic Core</span>
            <span>• Patient-Controlled Web Crypto Architecture</span>
          </div>

          <div className="flex items-center gap-4 text-[11px]">
            <span className="flex items-center gap-1 text-slate-400">
              <Lock className="h-3 w-3 text-emerald-400" /> AES-256-GCM
            </span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-400">Zero Server Plaintext</span>
            <span className="text-slate-600">|</span>
            <span className="text-amber-400 flex items-center gap-1">
              <Sparkles className="h-3 w-3" /> Ephemeral Emergency Sharing
            </span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onSuccess={fetchRecords}
      />

      <RecordDetailModal
        record={selectedRecord}
        onClose={() => setSelectedRecord(null)}
      />

      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={(loggedUser) => {
          setUser(loggedUser);
          fetchRecords();
        }}
      />
    </div>
  );
}

export default App;

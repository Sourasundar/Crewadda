import React, { useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Navbar } from './components/navbar/Navbar';
import { LandingPage } from './components/landing/LandingPage';
import { PatientDashboard } from './components/patient/PatientDashboard';
import { EmergencyDoctorView } from './components/doctor/EmergencyDoctorView';
import { EmergencyShareModal } from './components/patient/EmergencyShareModal';
import { AddRecordModal } from './components/patient/AddRecordModal';
import { AuthModal } from './components/auth/AuthModal';
import { NotificationToast } from './components/common/NotificationToast';

function AppContent() {
  const { 
    activeRole, 
    setActiveRole, 
    user, 
    setEmergencySession, 
    showToast 
  } = useAuth();

  // Check URL query parameters and hash on load for direct emergency token access
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const emergencyToken = params.get('emergency_token');
    const hash = window.location.hash;

    if (emergencyToken) {
      let keyString = '';
      if (hash && hash.includes('key=')) {
        keyString = hash.split('key=')[1];
      }

      setEmergencySession({
        tokenId: emergencyToken,
        keyString: keyString,
        expiresAt: Date.now() + 15 * 60 * 1000,
      });

      setActiveRole('doctor');
      showToast(`Emergency Access Token #${emergencyToken} Loaded via Hash Link`, 'warning');
    }
  }, [setEmergencySession, setActiveRole, showToast]);

  return (
    <div className="min-h-screen flex flex-col font-sans transition-colors duration-200">
      <Navbar />

      <main className="flex-1">
        {activeRole === 'doctor' ? (
          <EmergencyDoctorView />
        ) : user ? (
          <PatientDashboard />
        ) : (
          <LandingPage />
        )}
      </main>

      {/* Global Modals & Notifications */}
      <EmergencyShareModal />
      <AddRecordModal />
      <AuthModal />
      <NotificationToast />

      {/* Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-900 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <span className="font-bold text-slate-700 dark:text-slate-200">MediVault</span> © {new Date().getFullYear()} — Lifetime Patient Controlled Vault
          </div>
          <div className="flex items-center space-x-4">
            <span className="text-emerald-500 font-semibold">● Client-Side AES-256</span>
            <span className="text-blue-500 font-semibold">● Zero-Knowledge Architecture</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  getCurrentUser, 
  loginWithGoogle, 
  loginWithEmail, 
  logoutUser,
  getPatientProfile,
  getMedicalRecords,
  getAccessGrants,
  getAuditLogs,
  addMedicalRecord,
  toggleRecordVisibility,
  saveAccessGrant,
  revokeAccessGrant,
  resetStoreToMock
} from '../services/firebaseService';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getCurrentUser);
  const [activeRole, setActiveRole] = useState('patient'); // 'patient' | 'doctor'
  const [profile, setProfile] = useState(getPatientProfile);
  const [records, setRecords] = useState(getMedicalRecords);
  const [grants, setGrants] = useState(getAccessGrants);
  const [auditLogs, setAuditLogs] = useState(getAuditLogs);

  // Active Emergency Doctor View State (if URL token detected)
  const [emergencySession, setEmergencySession] = useState(null);

  // Modals state
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isAddRecordModalOpen, setIsAddRecordModalOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Toast notification
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Sync refresh state
  const refreshStore = () => {
    setProfile(getPatientProfile());
    setRecords(getMedicalRecords());
    setGrants(getAccessGrants());
    setAuditLogs(getAuditLogs());
  };

  const handleLoginGoogle = async () => {
    try {
      const u = await loginWithGoogle();
      setUser(u);
      showToast(`Welcome back, ${u.displayName}! (Verified via Google)`, 'success');
      setIsAuthModalOpen(false);
    } catch (e) {
      showToast('Google Sign-In failed', 'error');
    }
  };

  const handleLoginEmail = async (email, password) => {
    try {
      const u = await loginWithEmail(email, password);
      setUser(u);
      showToast(`Logged in as ${u.email}`, 'success');
      setIsAuthModalOpen(false);
    } catch (e) {
      showToast('Login failed', 'error');
    }
  };

  const handleLogout = async () => {
    await logoutUser();
    setUser(null);
    showToast('Logged out of MediVault', 'info');
  };

  const handleAddRecord = (recordData) => {
    const created = addMedicalRecord(recordData);
    refreshStore();
    showToast(`Added encrypted record: ${created.medicine}`, 'success');
    return created;
  };

  const handleToggleVisibility = (recordId) => {
    const updated = toggleRecordVisibility(recordId);
    setRecords(updated);
    refreshStore();
    showToast('Updated record visibility settings', 'info');
  };

  const handleRevokeGrant = (grantId) => {
    const updated = revokeAccessGrant(grantId);
    setGrants(updated);
    refreshStore();
    showToast('Access token revoked instantly! Cryptographic key destroyed.', 'warning');
  };

  const handleResetData = () => {
    resetStoreToMock();
    refreshStore();
    showToast('Reset vault to sample mock dataset', 'info');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        activeRole,
        setActiveRole,
        profile,
        records,
        grants,
        auditLogs,
        emergencySession,
        setEmergencySession,
        isShareModalOpen,
        setIsShareModalOpen,
        isAddRecordModalOpen,
        setIsAddRecordModalOpen,
        isAuthModalOpen,
        setIsAuthModalOpen,
        toast,
        showToast,
        handleLoginGoogle,
        handleLoginEmail,
        handleLogout,
        handleAddRecord,
        handleToggleVisibility,
        handleRevokeGrant,
        handleResetData,
        refreshStore,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

import React, { useEffect, useState } from 'react';
import { 
  Key, ShieldAlert, Clock, Copy, Check, Stethoscope, ArrowRight 
} from 'lucide-react';
import QRCode from 'qrcode';
import confetti from 'canvas-confetti';

interface EmergencyToken {
  id: string;
  tokenCode: string;
  scope: string;
  expiresAt: string;
  maxAccessCount: number;
  currentAccessCount: number;
  isRevoked: number | boolean;
  createdReason?: string;
  createdAt: string;
}

interface EmergencyCenterProps {
  user: any;
  onSwitchToDoctorPortal: (code: string) => void;
}

export const EmergencyCenter: React.FC<EmergencyCenterProps> = ({ onSwitchToDoctorPortal }) => {
  const [tokens, setTokens] = useState<EmergencyToken[]>([]);
  const [durationMinutes, setDurationMinutes] = useState(60);
  const [scope, setScope] = useState<'summary' | 'full'>('summary');
  const [reason, setReason] = useState('Emergency ER Access');

  const [isGenerating, setIsGenerating] = useState(false);
  const [activeQrUrl, setActiveQrUrl] = useState<string>('');
  const [selectedToken, setSelectedToken] = useState<EmergencyToken | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const fetchTokens = async () => {
    try {
      const jwt = localStorage.getItem('aegis_jwt_token');
      const res = await fetch('http://localhost:5000/api/emergency/tokens', {
        headers: { Authorization: `Bearer ${jwt}` }
      });
      const data = await res.json();
      if (res.ok) {
        setTokens(data.tokens || []);
        if (data.tokens && data.tokens.length > 0 && !selectedToken) {
          const active = data.tokens.find((t: EmergencyToken) => !t.isRevoked && new Date(t.expiresAt) > new Date());
          if (active) setSelectedToken(active);
        }
      }
    } catch (err) {
      console.error('Error fetching emergency tokens:', err);
    }
  };

  useEffect(() => {
    fetchTokens();
  }, []);

  // Generate QR code canvas data URL when selectedToken changes
  useEffect(() => {
    if (selectedToken) {
      const shareUrl = `${window.location.origin}/?emergency_key=${selectedToken.tokenCode}`;
      QRCode.toDataURL(shareUrl, { width: 220, margin: 2, color: { dark: '#022c22', light: '#ffffff' } })
        .then(url => setActiveQrUrl(url))
        .catch(err => console.error(err));
    }
  }, [selectedToken]);

  const handleGenerateToken = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setIsGenerating(true);
      const jwt = localStorage.getItem('aegis_jwt_token');
      const res = await fetch('http://localhost:5000/api/emergency/tokens', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${jwt}`
        },
        body: JSON.stringify({
          durationMinutes,
          scope,
          createdReason: reason,
          maxAccessCount: 10
        })
      });

      const data = await res.json();
      if (res.ok && data.token) {
        confetti({ particleCount: 60, spread: 70, origin: { y: 0.6 } });
        setSelectedToken(data.token);
        fetchTokens();
      }
    } catch (err) {
      console.error('Error generating token:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleRevokeToken = async (id: string) => {
    try {
      const jwt = localStorage.getItem('aegis_jwt_token');
      const res = await fetch(`http://localhost:5000/api/emergency/revoke/${id}`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${jwt}` }
      });
      if (res.ok) {
        fetchTokens();
        if (selectedToken?.id === id) {
          setSelectedToken(prev => prev ? { ...prev, isRevoked: 1 } : null);
        }
      }
    } catch (err) {
      console.error('Error revoking token:', err);
    }
  };

  const handleCopy = (code: string) => {
    const shareUrl = `${window.location.origin}/?emergency_key=${code}`;
    navigator.clipboard.writeText(shareUrl);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2500);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-r from-slate-900 via-slate-900 to-amber-950/40 p-6 shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 -mr-12 -mt-12 h-48 w-48 rounded-full bg-amber-500/10 blur-3xl"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="rounded-md bg-amber-500/10 px-2.5 py-1 text-xs font-bold text-amber-400 border border-amber-500/20 flex items-center gap-1.5 w-fit">
              <Key className="h-3.5 w-3.5" /> Emergency LifeLine Key Engine
            </span>
            <h1 className="text-2xl font-bold text-white tracking-tight">Temporary Cryptographic Access Sharing</h1>
            <p className="text-xs text-slate-400 max-w-2xl">
              Instantly generate time-limited Emergency Keys (QR Codes / PINs) to share your critical allergies, blood type, and EHR summary with attending doctors during emergencies. Zero patient login required for first responders.
            </p>
          </div>

          <button
            onClick={() => onSwitchToDoctorPortal(selectedToken ? selectedToken.tokenCode : 'EMG-8924')}
            className="flex items-center gap-2 rounded-xl bg-rose-500/20 border border-rose-500/40 px-4 py-2.5 text-xs font-bold text-rose-300 hover:bg-rose-500/30 transition-all glow-rose shrink-0 cursor-pointer"
          >
            <Stethoscope className="h-4 w-4" />
            <span>Test Doctor ER View</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Key Generator Form */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 shadow-lg space-y-4">
            <div className="flex items-center gap-2 border-b border-slate-800 pb-3">
              <Key className="h-4 w-4 text-amber-400" />
              <h3 className="text-sm font-bold text-white">Generate Emergency Access Key</h3>
            </div>

            <form onSubmit={handleGenerateToken} className="space-y-4">
              {/* Duration Option */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Access Duration</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { label: '15 Mins (ER Triage)', val: 15 },
                    { label: '1 Hour (Paramedic)', val: 60 },
                    { label: '24 Hours (Hospital)', val: 1440 },
                    { label: '7 Days (Specialist)', val: 10080 }
                  ].map((item) => (
                    <button
                      key={item.val}
                      type="button"
                      onClick={() => setDurationMinutes(item.val)}
                      className={`p-2.5 rounded-xl border text-center font-medium transition-all ${
                        durationMinutes === item.val
                          ? 'border-amber-500 bg-amber-500/10 text-amber-300'
                          : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Granular Scope Selection */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1.5">Sharing Scope</label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setScope('summary')}
                    className={`p-3 rounded-xl border text-left space-y-1 transition-all ${
                      scope === 'summary'
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300'
                        : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <p className="font-bold">ER Summary</p>
                    <p className="text-[10px] text-slate-400">Blood group, allergies, active meds, critical ECG</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setScope('full')}
                    className={`p-3 rounded-xl border text-left space-y-1 transition-all ${
                      scope === 'full'
                        ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300'
                        : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                    }`}
                  >
                    <p className="font-bold">Full Vault Access</p>
                    <p className="text-[10px] text-slate-400">All lifetime health records and diagnostic reports</p>
                  </button>
                </div>
              </div>

              {/* Reason */}
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">Reason / Hospital Tag</label>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. St. Jude Hospital ER Visit"
                  className="w-full rounded-xl border border-slate-800 bg-slate-950 px-3.5 py-2 text-xs text-slate-200 focus:border-amber-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isGenerating}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-amber-500 py-3 text-xs font-bold text-slate-950 hover:bg-amber-400 shadow-md shadow-amber-500/20 disabled:opacity-50 transition-all cursor-pointer"
              >
                <Key className="h-4 w-4" />
                <span>{isGenerating ? 'Generating Cryptographic Pass...' : 'Create Active Emergency Pass'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Active QR Code & Shareable Pass */}
        <div className="lg:col-span-7 space-y-6">
          {selectedToken && !selectedToken.isRevoked && new Date(selectedToken.expiresAt) > new Date() ? (
            <div className="rounded-2xl border border-amber-500/30 bg-slate-900/90 p-6 shadow-2xl space-y-6 relative">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                  </span>
                  <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Active Emergency LifeLine Key</span>
                </div>

                <button
                  onClick={() => handleRevokeToken(selectedToken.id)}
                  className="flex items-center gap-1.5 rounded-lg bg-rose-950/80 px-3 py-1.5 text-xs font-semibold text-rose-300 border border-rose-800/60 hover:bg-rose-900 transition-all cursor-pointer"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  <span>Panic Revoke Key</span>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-6">
                {/* QR Code Container */}
                {activeQrUrl ? (
                  <div className="rounded-2xl bg-white p-3 shadow-xl border-4 border-emerald-500/30 shrink-0">
                    <img src={activeQrUrl} alt="Emergency QR Code" className="h-44 w-44 object-contain" />
                  </div>
                ) : null}

                {/* Key Details */}
                <div className="space-y-3 flex-1 text-center sm:text-left">
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider">Emergency Key PIN Code</p>
                    <p className="text-3xl font-mono font-extrabold text-amber-400 tracking-wider">
                      {selectedToken.tokenCode}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-950 p-3 rounded-xl border border-slate-800">
                    <div>
                      <p className="text-[10px] text-slate-500">Scope</p>
                      <p className="font-semibold text-slate-200 capitalize">{selectedToken.scope}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-500">Access Limit</p>
                      <p className="font-semibold text-slate-200">{selectedToken.currentAccessCount} / {selectedToken.maxAccessCount} Views</p>
                    </div>
                    <div className="col-span-2 pt-1 border-t border-slate-800 flex items-center gap-1 text-[11px] text-amber-400">
                      <Clock className="h-3.5 w-3.5" />
                      <span>Expires: {new Date(selectedToken.expiresAt).toLocaleTimeString()} ({new Date(selectedToken.expiresAt).toLocaleDateString()})</span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      onClick={() => handleCopy(selectedToken.tokenCode)}
                      className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-slate-800 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-all"
                    >
                      {copiedCode === selectedToken.tokenCode ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                      <span>{copiedCode === selectedToken.tokenCode ? 'Link Copied!' : 'Copy Doctor URL'}</span>
                    </button>

                    <button
                      onClick={() => onSwitchToDoctorPortal(selectedToken.tokenCode)}
                      className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 px-3.5 py-2 text-xs font-bold text-emerald-400 hover:bg-emerald-500/20 transition-all"
                    >
                      <Stethoscope className="h-4 w-4" />
                      <span>Open Doctor View</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 text-center space-y-3">
              <Key className="mx-auto h-10 w-10 text-slate-600" />
              <h3 className="text-sm font-semibold text-slate-300">No Active Emergency Key Selected</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Use the generator form on the left to create a time-limited QR code key for first responders.
              </p>
            </div>
          )}

          {/* Tokens History Table */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-5 space-y-3">
            <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Emergency Key History & Audit Status</h3>

            {tokens.length === 0 ? (
              <p className="text-xs text-slate-500 italic">No previous keys generated.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-slate-950 text-[10px] uppercase text-slate-500">
                    <tr>
                      <th className="p-2.5 rounded-l-lg">PIN Code</th>
                      <th className="p-2.5">Scope</th>
                      <th className="p-2.5">Created</th>
                      <th className="p-2.5">Status</th>
                      <th className="p-2.5 text-right rounded-r-lg">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {tokens.map((t) => {
                      const isExpired = new Date(t.expiresAt) < new Date();
                      return (
                        <tr key={t.id} className="hover:bg-slate-800/40">
                          <td className="p-2.5 font-mono font-bold text-amber-400">{t.tokenCode}</td>
                          <td className="p-2.5 capitalize">{t.scope}</td>
                          <td className="p-2.5 text-[11px] text-slate-400">{new Date(t.createdAt).toLocaleTimeString()}</td>
                          <td className="p-2.5">
                            {t.isRevoked ? (
                              <span className="rounded bg-rose-500/10 px-2 py-0.5 text-[10px] text-rose-400 font-bold border border-rose-500/20">Revoked</span>
                            ) : isExpired ? (
                              <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400">Expired</span>
                            ) : (
                              <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-400 font-bold border border-emerald-500/20">Active</span>
                            )}
                          </td>
                          <td className="p-2.5 text-right">
                            {!t.isRevoked && !isExpired ? (
                              <button
                                onClick={() => handleRevokeToken(t.id)}
                                className="text-[11px] font-semibold text-rose-400 hover:underline"
                              >
                                Revoke
                              </button>
                            ) : (
                              <span className="text-slate-600">—</span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

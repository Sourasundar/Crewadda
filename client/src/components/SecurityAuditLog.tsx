import React, { useEffect, useState } from 'react';
import { Activity, ShieldAlert, Stethoscope, FileText, Clock } from 'lucide-react';

interface AuditLog {
  id: string;
  action: string;
  accessorRole: string;
  accessorName: string;
  accessorFacility: string;
  ipAddress: string;
  userAgent: string;
  timestamp: string;
  details: string;
}

export const SecurityAuditLog: React.FC = () => {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterAction, setFilterAction] = useState('ALL');

  const fetchAuditLogs = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('aegis_jwt_token');
      const res = await fetch('http://localhost:5000/api/audit-logs', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      if (res.ok) {
        setLogs(data.logs || []);
      }
    } catch (err) {
      console.error('Error fetching audit logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditLogs();
  }, []);

  const filteredLogs = logs.filter((log) => {
    if (filterAction === 'ALL') return true;
    if (filterAction === 'EMERGENCY') return log.action.includes('EMERGENCY') || log.action.includes('TOKEN');
    if (filterAction === 'REVOKED') return log.action.includes('REVOKED');
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-sky-500/20 bg-gradient-to-r from-slate-900 via-slate-900 to-sky-950/40 p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-2">
            <span className="rounded-md bg-sky-500/10 px-2.5 py-1 text-xs font-bold text-sky-400 border border-sky-500/20 flex items-center gap-1.5 w-fit">
              <Activity className="h-3.5 w-3.5" /> Immutable Security Audit Trail
            </span>
            <h1 className="text-2xl font-bold text-white tracking-tight">Real-Time Access & Key Audit Log</h1>
            <p className="text-xs text-slate-400 max-w-2xl">
              Track every emergency access attempt by doctors, paramedic teams, and patient self-actions. Includes IP addresses, location facilities, timestamps, and access key IDs.
            </p>
          </div>

          <button
            onClick={fetchAuditLogs}
            className="flex items-center gap-2 rounded-xl bg-slate-800 border border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-200 hover:bg-slate-700 transition-all shrink-0 cursor-pointer"
          >
            <Clock className="h-4 w-4 text-sky-400" />
            <span>Refresh Audit Trail</span>
          </button>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex items-center gap-2">
        {['ALL', 'EMERGENCY', 'REVOKED'].map((filter) => (
          <button
            key={filter}
            onClick={() => setFilterAction(filter)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
              filterAction === filter
                ? 'bg-slate-800 text-sky-400 border border-slate-700'
                : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
            }`}
          >
            {filter === 'ALL' ? 'All Audit Events' : filter === 'EMERGENCY' ? 'Doctor Emergency Access' : 'Key Revocations'}
          </button>
        ))}
      </div>

      {/* Audit Log Timeline */}
      {loading ? (
        <div className="p-12 text-center text-xs text-slate-400">Loading audit history...</div>
      ) : filteredLogs.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-8 text-center text-xs text-slate-400">
          No security audit records match the selected filter.
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-6 space-y-4">
          {filteredLogs.map((log) => {
            const isEmergencyGranted = log.action === 'EMERGENCY_ACCESS_GRANTED';
            const isDenied = log.action === 'EMERGENCY_ACCESS_DENIED';
            const isRevoked = log.action === 'TOKEN_REVOKED';

            return (
              <div
                key={log.id}
                className={`relative flex items-start gap-4 rounded-xl border p-4 transition-all text-xs ${
                  isEmergencyGranted
                    ? 'border-emerald-500/30 bg-emerald-950/10'
                    : isDenied || isRevoked
                    ? 'border-rose-500/30 bg-rose-950/10'
                    : 'border-slate-800/80 bg-slate-950/50'
                }`}
              >
                {/* Event Icon */}
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                  isEmergencyGranted
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    : isDenied || isRevoked
                    ? 'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    : 'bg-sky-500/10 text-sky-400 border-sky-500/20'
                }`}>
                  {isEmergencyGranted ? (
                    <Stethoscope className="h-5 w-5" />
                  ) : isDenied || isRevoked ? (
                    <ShieldAlert className="h-5 w-5" />
                  ) : (
                    <FileText className="h-5 w-5" />
                  )}
                </div>

                {/* Event Details */}
                <div className="flex-1 space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div className="flex items-center gap-2">
                      <span className={`font-bold font-mono ${
                        isEmergencyGranted ? 'text-emerald-400' : isDenied || isRevoked ? 'text-rose-400' : 'text-sky-300'
                      }`}>
                        {log.action}
                      </span>
                      <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-300">
                        {log.accessorRole}
                      </span>
                    </div>

                    <span className="text-[11px] text-slate-400 font-mono">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-slate-200 font-medium">{log.details}</p>

                  <div className="flex flex-wrap items-center gap-4 text-[11px] text-slate-400 pt-1">
                    <span>
                      <strong>Accessor:</strong> {log.accessorName || 'System'} ({log.accessorFacility || 'Aegis Core'})
                    </span>
                    <span>
                      <strong>IP Address:</strong> <code className="text-slate-300">{log.ipAddress || '127.0.0.1'}</code>
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

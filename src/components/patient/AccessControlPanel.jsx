import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Tooltip } from '../common/Tooltip';
import { 
  ShieldAlert, 
  Trash2, 
  Clock, 
  Key, 
  UserCheck, 
  Activity, 
  ShieldCheck, 
  AlertOctagon,
  Globe,
  Lock,
  RefreshCw
} from 'lucide-react';

export function AccessControlPanel() {
  const { grants, auditLogs, handleRevokeGrant, refreshStore } = useAuth();

  return (
    <div className="space-y-8">
      
      {/* Section 1: Active Emergency Access Tokens */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
              <Key className="w-5 h-5 text-emerald-500" />
              <span>Active Cryptographic Access Grants</span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Physicians or responders currently holding valid ephemeral decryption keys.
            </p>
          </div>
          
          <button
            onClick={refreshStore}
            className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            title="Refresh Access Status"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>

        {grants.filter(g => g.status === 'active').length === 0 ? (
          <div className="p-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 text-center">
            <ShieldCheck className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">No active doctor access sessions</h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Your vault data is currently 100% locked. No external keys exist in circulation.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {grants.map(grant => {
              const isRevoked = grant.status === 'revoked';
              return (
                <div
                  key={grant.id || grant.tokenId}
                  className={`p-6 rounded-3xl border transition-all ${
                    isRevoked
                      ? 'bg-slate-100/50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-md'
                  }`}
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {grant.doctorName}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isRevoked 
                            ? 'bg-rose-500/10 text-rose-500' 
                            : 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                        }`}>
                          {isRevoked ? 'REVOKED' : 'ACTIVE SESSION'}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                        {grant.hospital}
                      </div>
                    </div>

                    {!isRevoked && (
                      <Tooltip content="Instantly purges the decryption key from circulation and locks doctor view immediately.">
                        <button
                          onClick={() => handleRevokeGrant(grant.id || grant.tokenId)}
                          className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500 hover:text-white text-rose-600 dark:text-rose-400 border border-rose-500/20 rounded-xl text-xs font-bold transition-all flex items-center space-x-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Revoke Now</span>
                        </button>
                      </Tooltip>
                    )}
                  </div>

                  <div className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Token ID:</span>
                      <span className="font-mono font-bold text-blue-600 dark:text-blue-400">#{grant.tokenId}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Key Fingerprint:</span>
                      <span className="font-mono font-semibold">{grant.tokenFingerprint || 'A94F8E21B0'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Granted Scope:</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{grant.scope}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Last Active IP:</span>
                      <span className="font-mono text-[11px]">{grant.ipAddress || '198.51.100.42'}</span>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: Real-time Access Audit Trail */}
      <div>
        <div className="mb-4">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center space-x-2">
            <Activity className="w-5 h-5 text-blue-500" />
            <span>Cryptographic Access Audit Trail</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Immutable log of all decryption pings, key derivations, and access revocations.
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-4">Timestamp</th>
                <th className="p-4">Accessor / User</th>
                <th className="p-4">Action Performed</th>
                <th className="p-4">Status</th>
                <th className="p-4">Token ID</th>
                <th className="p-4 text-right">IP Address</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {auditLogs.map(log => (
                <tr key={log.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="p-4 font-mono text-slate-400 whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="p-4 font-semibold text-slate-900 dark:text-white">
                    {log.accessorName}
                  </td>
                  <td className="p-4">
                    <div className="font-medium text-slate-800 dark:text-slate-200">{log.action}</div>
                    {log.details && <div className="text-[11px] text-slate-400 italic">{log.details}</div>}
                  </td>
                  <td className="p-4">
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      log.status.includes('Revoked') || log.status.includes('Denied')
                        ? 'bg-rose-500/10 text-rose-500 border border-rose-500/20'
                        : log.status.includes('Active') || log.status.includes('Granted')
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                        : 'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                    }`}>
                      {log.status}
                    </span>
                  </td>
                  <td className="p-4 font-mono font-semibold text-blue-600 dark:text-blue-400">
                    {log.tokenId || 'N/A'}
                  </td>
                  <td className="p-4 text-right font-mono text-[11px] text-slate-400">
                    {log.ipAddress}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

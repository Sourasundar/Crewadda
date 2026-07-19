import React, { useState } from 'react';
import { HelpCircle, ShieldCheck } from 'lucide-react';

export function Tooltip({ content, children, icon = 'help' }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative inline-flex items-center" onMouseEnter={() => setVisible(true)} onMouseLeave={() => setVisible(false)}>
      {children ? (
        children
      ) : (
        <button type="button" className="text-slate-400 hover:text-blue-500 transition-colors ml-1 focus:outline-none">
          {icon === 'shield' ? <ShieldCheck className="w-4 h-4 text-emerald-500" /> : <HelpCircle className="w-4 h-4" />}
        </button>
      )}

      {visible && (
        <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 w-64 p-3 bg-slate-900 text-slate-100 text-xs rounded-xl shadow-2xl z-50 pointer-events-none border border-slate-700 backdrop-blur-md animate-in fade-in duration-150">
          <div className="flex items-start space-x-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <div>{content}</div>
          </div>
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-900" />
        </div>
      )}
    </div>
  );
}

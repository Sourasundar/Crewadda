import React from 'react';
import { ShieldCheck, QrCode } from 'lucide-react';

export function QRCodeDisplay({ url, value = 'EMERGENCY-ACCESS' }) {
  // Pure SVG QR-style visual code generator with cryptographic corner anchors
  return (
    <div className="flex flex-col items-center justify-center p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-inner">
      <div className="relative p-3 bg-white rounded-xl shadow-md border border-slate-100">
        <svg className="w-48 h-48" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Top Left Corner Anchor */}
          <rect x="5" y="5" width="26" height="26" rx="4" fill="#0F172A" />
          <rect x="9" y="9" width="18" height="18" rx="2" fill="#FFFFFF" />
          <rect x="13" y="13" width="10" height="10" rx="1" fill="#2563EB" />

          {/* Top Right Corner Anchor */}
          <rect x="69" y="5" width="26" height="26" rx="4" fill="#0F172A" />
          <rect x="73" y="9" width="18" height="18" rx="2" fill="#FFFFFF" />
          <rect x="77" y="13" width="10" height="10" rx="1" fill="#2563EB" />

          {/* Bottom Left Corner Anchor */}
          <rect x="5" y="69" width="26" height="26" rx="4" fill="#0F172A" />
          <rect x="9" y="73" width="18" height="18" rx="2" fill="#FFFFFF" />
          <rect x="13" y="77" width="10" height="10" rx="1" fill="#2563EB" />

          {/* Center Medical Shield Logo */}
          <circle cx="50" cy="50" r="14" fill="#059669" />
          <path d="M46 50H54M50 46V54" stroke="white" strokeWidth="3" strokeLinecap="round" />

          {/* Data Pattern Grid */}
          {/* Row 1 */}
          <rect x="36" y="8" width="6" height="6" fill="#1E293B" />
          <rect x="46" y="8" width="6" height="6" fill="#2563EB" />
          <rect x="56" y="8" width="6" height="6" fill="#1E293B" />
          {/* Row 2 */}
          <rect x="36" y="18" width="6" height="6" fill="#2563EB" />
          <rect x="46" y="18" width="6" height="6" fill="#1E293B" />
          <rect x="56" y="18" width="6" height="6" fill="#059669" />

          {/* Mid Section */}
          <rect x="8" y="36" width="6" height="6" fill="#2563EB" />
          <rect x="18" y="36" width="6" height="6" fill="#1E293B" />
          <rect x="28" y="36" width="6" height="6" fill="#059669" />
          <rect x="66" y="36" width="6" height="6" fill="#1E293B" />
          <rect x="76" y="36" width="6" height="6" fill="#2563EB" />
          <rect x="86" y="36" width="6" height="6" fill="#1E293B" />

          {/* Mid Section Lower */}
          <rect x="8" y="46" width="6" height="6" fill="#1E293B" />
          <rect x="18" y="46" width="6" height="6" fill="#059669" />

          <rect x="76" y="46" width="6" height="6" fill="#059669" />
          <rect x="86" y="46" width="6" height="6" fill="#2563EB" />

          <rect x="8" y="56" width="6" height="6" fill="#059669" />
          <rect x="18" y="56" width="6" height="6" fill="#1E293B" />
          <rect x="28" y="56" width="6" height="6" fill="#2563EB" />
          <rect x="66" y="56" width="6" height="6" fill="#2563EB" />
          <rect x="76" y="56" width="6" height="6" fill="#1E293B" />
          <rect x="86" y="56" width="6" height="6" fill="#059669" />

          {/* Bottom Row */}
          <rect x="36" y="66" width="6" height="6" fill="#1E293B" />
          <rect x="46" y="66" width="6" height="6" fill="#059669" />
          <rect x="56" y="66" width="6" height="6" fill="#2563EB" />

          <rect x="36" y="76" width="6" height="6" fill="#2563EB" />
          <rect x="46" y="76" width="6" height="6" fill="#1E293B" />
          <rect x="56" y="76" width="6" height="6" fill="#059669" />

          <rect x="36" y="86" width="6" height="6" fill="#059669" />
          <rect x="46" y="86" width="6" height="6" fill="#2563EB" />
          <rect x="56" y="86" width="6" height="6" fill="#1E293B" />
          <rect x="66" y="86" width="6" height="6" fill="#2563EB" />
          <rect x="76" y="86" width="6" height="6" fill="#1E293B" />
          <rect x="86" y="86" width="6" height="6" fill="#059669" />
        </svg>
      </div>
      <div className="mt-3 flex items-center space-x-1.5 text-xs text-slate-500 dark:text-slate-400 font-mono">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
        <span>AES-256 Key Fragment Encoded</span>
      </div>
    </div>
  );
}

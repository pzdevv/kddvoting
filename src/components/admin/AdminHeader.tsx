'use client';

import Link from 'next/link';
import { WifiHigh, ArrowSquareOut, List } from '@phosphor-icons/react';

export function AdminHeader({
  username,
  onOpenMobileMenu,
}: {
  username: string;
  onOpenMobileMenu?: () => void;
}) {
  return (
    <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/80 px-3 sm:px-6 py-3 flex items-center justify-between gap-2 print:hidden sticky top-0 z-30">
      <div className="flex items-center gap-2 sm:gap-3">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="md:hidden p-2 bg-white border border-slate-300 rounded-md text-slate-800 hover:bg-slate-50 cursor-pointer"
            aria-label="Open menu"
          >
            <List className="w-4 h-4" />
          </button>
        )}

        <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-slate-700 border border-slate-300 bg-white px-2.5 py-1 rounded-md font-mono">
          <WifiHigh className="w-3.5 h-3.5 text-slate-700" />
          EVM KDD
        </span>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        <Link
          href="/register"
          target="_blank"
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 rounded-md text-xs font-medium transition-colors"
        >
          <span>Register</span>
          <ArrowSquareOut className="w-3.5 h-3.5 text-slate-500" />
        </Link>

        <Link
          href="/vote"
          target="_blank"
          className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 rounded-md text-xs font-medium transition-colors"
        >
          <span>Kiosk</span>
          <ArrowSquareOut className="w-3.5 h-3.5 text-slate-500" />
        </Link>

        <div className="flex items-center gap-2 pl-2 border-l border-slate-200">
          <div className="w-7 h-7 rounded-md bg-slate-900 text-white flex items-center justify-center font-semibold text-xs shrink-0">
            {username.charAt(0).toUpperCase()}
          </div>
          <div className="hidden sm:block text-xs font-medium text-slate-900">{username}</div>
        </div>
      </div>
    </header>
  );
}

'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  SquaresFour,
  Calendar,
  Buildings,
  ChartBar,
  FileText,
  SignOut,
  CaretLeft,
  CaretRight,
  ArrowSquareOut,
  Users,
  X,
} from '@phosphor-icons/react';

interface AdminSidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export function AdminSidebar({ mobileOpen = false, onCloseMobile }: AdminSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('evmkdd_sidebar_collapsed');
    if (saved !== null) {
      setCollapsed(saved === 'true');
    }
  }, []);

  const toggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('evmkdd_sidebar_collapsed', String(next));
      return next;
    });
  };

  const navItems = [
    { label: 'Overview', href: '/admin/dashboard', icon: SquaresFour },
    { label: 'Voters & Codes', href: '/admin/voters', icon: Users },
    { label: 'Floors & Projects', href: '/admin/floors', icon: Buildings },
    { label: 'Results', href: '/admin/results', icon: ChartBar },
    { label: 'Events', href: '/admin/elections', icon: Calendar },
    { label: 'Audit Logs', href: '/admin/audit-logs', icon: FileText },
  ];

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/admin/login');
      router.refresh();
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const renderSidebarContent = (isMobileDrawer: boolean) => {
    const isCollapsed = isMobileDrawer ? false : collapsed;
    return (
      <>
        <div className="p-3 border-b border-slate-200/80 flex items-center justify-between gap-2 h-16 shrink-0">
          <Link
            href="/admin/dashboard"
            onClick={isMobileDrawer ? onCloseMobile : undefined}
            className="flex items-center gap-2 overflow-hidden py-1"
          >
            {!isCollapsed ? (
              <img src="/logo.svg" alt="Kavya" className="h-8 w-auto object-contain" />
            ) : (
              <div className="w-9 h-9 shrink-0 flex items-center justify-center bg-white/80 border border-slate-200 rounded-md p-1">
                <img src="/logo.svg" alt="Kavya" className="object-contain w-full h-full" />
              </div>
            )}
          </Link>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-1.5 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer shrink-0"
              aria-label="Close menu"
            >
              <X className="w-5 h-5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={toggleCollapse}
              className="p-1 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors cursor-pointer shrink-0"
              title={collapsed ? 'Expand' : 'Collapse'}
            >
              {collapsed ? <CaretRight className="w-4 h-4" /> : <CaretLeft className="w-4 h-4" />}
            </button>
          )}
        </div>

        <div className="p-2.5 border-b border-slate-200/80 shrink-0">
          {!isCollapsed ? (
            <Link
              href="/vote"
              target="_blank"
              onClick={isMobileDrawer ? onCloseMobile : undefined}
              className="inline-flex items-center justify-between w-full px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-xs font-semibold transition-colors"
            >
              <span>Launch Kiosk</span>
              <ArrowSquareOut className="w-3.5 h-3.5 text-white/80" />
            </Link>
          ) : (
            <Link
              href="/vote"
              target="_blank"
              title="Launch Kiosk"
              className="flex items-center justify-center p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors"
            >
              <ArrowSquareOut className="w-4 h-4" />
            </Link>
          )}
        </div>

        <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={isMobileDrawer ? onCloseMobile : undefined}
                title={isCollapsed ? item.label : undefined}
                className={`flex items-center gap-2.5 px-2.5 py-2.5 rounded-md text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-slate-900 text-white font-semibold'
                    : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                } ${isCollapsed ? 'justify-center' : ''}`}
              >
                <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                {!isCollapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-2 border-t border-slate-200/80 shrink-0">
          <button
            type="button"
            onClick={handleLogout}
            title={isCollapsed ? 'Sign Out' : undefined}
            className={`w-full flex items-center gap-2.5 px-2.5 py-2.5 rounded-md text-xs font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer ${
              isCollapsed ? 'justify-center' : ''
            }`}
          >
            <SignOut className="w-4 h-4 shrink-0 text-slate-500" />
            {!isCollapsed && <span>Sign Out</span>}
          </button>
        </div>
      </>
    );
  };

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden md:flex bg-white/80 backdrop-blur-md text-slate-900 flex-col min-h-dvh border-r border-slate-200/80 transition-all duration-300 select-none relative shrink-0 ${
          collapsed ? 'w-16' : 'w-60'
        }`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] bg-white/95 backdrop-blur-md text-slate-900 flex flex-col h-full border-r border-slate-200 shadow-xl select-none">
            {renderSidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}

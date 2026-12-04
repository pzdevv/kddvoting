'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  CheckSquare,
  Buildings,
  FolderOpen,
  Pause,
  CheckCircle,
  ArrowSquareOut,
  ArrowRight,
  ChartBar,
  NotePencil,
} from '@phosphor-icons/react';
import { ConfirmModal, type ModalState } from '@/components/admin/ConfirmModal';

export default function AdminDashboardPage() {
  const [election, setElection] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [modal, setModal] = useState<ModalState>({ open: false, title: '', message: '' });

  const fetchDashboardData = async () => {
    if (statusUpdating) return;
    try {
      const res = await fetch('/api/admin/elections');
      if (res.ok) {
        const data = await res.json();
        if (data && data.length > 0) {
          setElection((prev: any) => {
            if (!prev) return data[0];
            const match = data.find((e: any) => e.id === prev.id);
            return match || data[0];
          });
        }
      }
    } catch (error) {
      console.error('Failed to load event:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleStatusChange = async (newStatus: string) => {
    if (!election || statusUpdating || newStatus === election.status) return;

    setStatusUpdating(true);
    const previousStatus = election.status;
    setElection((prev: any) => ({ ...prev, status: newStatus }));

    try {
      const res = await fetch(`/api/admin/elections/${election.id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        const err = await res.json();
        setElection((prev: any) => ({ ...prev, status: previousStatus }));
        if (res.status === 401) {
          setModal({
            open: true,
            title: 'Session Expired',
            message: 'Admin session expired. Please sign in again.',
            variant: 'alert',
            onConfirm: () => {
              window.location.href = '/admin/login';
            },
          });
          return;
        }
        setModal({
          open: true,
          title: 'Update Failed',
          message: err.error || 'Failed to update event status.',
          variant: 'alert',
        });
        return;
      }

      const updated = await res.json();
      setElection((prev: any) => ({ ...prev, status: updated.status }));
    } catch {
      setElection((prev: any) => ({ ...prev, status: previousStatus }));
      setModal({
        open: true,
        title: 'Network Error',
        message: 'Network error updating event status.',
        variant: 'alert',
      });
    } finally {
      setStatusUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-slate-500 font-medium text-xs">Loading overview...</div>
      </div>
    );
  }

  if (!election) {
    return (
      <div className="bg-white rounded-xl p-8 border border-slate-200 text-center max-w-xl mx-auto my-12">
        <h2 className="text-xl font-bold text-slate-900 mb-2">No showcase event configured</h2>
        <p className="text-xs text-slate-600 mb-6">
          Create your first event to add floors and projects for visitor voting.
        </p>
        <Link
          href="/admin/elections"
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md text-xs transition-colors"
        >
          Create new event
        </Link>
      </div>
    );
  }

  const counts = election._count || {};
  const totalFloors = counts.floors || 0;
  const totalProjects = counts.projects || 0;
  const totalBallots = counts.ballots || 0;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'OPEN':
        return (
          <span className="px-2.5 py-1 bg-slate-900 text-white rounded-md text-xs font-medium inline-flex items-center gap-1.5">
            Open
          </span>
        );
      case 'PAUSED':
        return (
          <span className="px-2.5 py-1 bg-white text-slate-900 border border-slate-900 rounded-md text-xs font-medium inline-flex items-center gap-1">
            <Pause className="w-3 h-3" />
            Paused
          </span>
        );
      case 'CLOSED':
        return (
          <span className="px-2.5 py-1 bg-white text-slate-600 border border-slate-300 rounded-md text-xs font-medium inline-flex items-center gap-1">
            <CheckCircle className="w-3 h-3" />
            Closed
          </span>
        );
      default:
        return (
          <span className="px-2.5 py-1 bg-white text-slate-600 border border-slate-300 rounded-md text-xs font-medium inline-flex items-center gap-1">
            <NotePencil className="w-3 h-3" />
            Draft
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Event Card */}
      <div className="bg-white rounded-xl p-6 border border-slate-200 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              {getStatusBadge(election.status)}
              <span className="text-xs text-slate-500 font-mono">Date: {election.date}</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">{election.title}</h1>
          </div>

          <Link
            href="/vote"
            target="_blank"
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-md flex items-center gap-2 shrink-0 transition-colors"
          >
            <span>Open Kiosk</span>
            <ArrowSquareOut className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Status Switcher */}
        <div className="pt-4 border-t border-slate-200">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-slate-500">Kiosk voting status</span>
            {statusUpdating && <span className="text-xs text-blue-600 font-medium">Updating...</span>}
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'DRAFT', label: 'Draft' },
              { id: 'OPEN', label: 'Open for voting' },
              { id: 'PAUSED', label: 'Pause voting' },
              { id: 'CLOSED', label: 'Close voting' },
            ].map((st) => {
              const active = election.status === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => handleStatusChange(st.id)}
                  disabled={statusUpdating}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-slate-900 text-white border-slate-900 font-semibold'
                      : 'bg-white text-slate-700 hover:bg-slate-50 border-slate-200'
                  }`}
                >
                  {st.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Floors</span>
            <Buildings className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-3xl font-bold text-slate-900 font-mono mt-2">{totalFloors}</div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Projects</span>
            <FolderOpen className="w-4 h-4 text-slate-400" />
          </div>
          <div className="text-3xl font-bold text-slate-900 font-mono mt-2">{totalProjects}</div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Ballots Cast</span>
            <CheckSquare className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-3xl font-bold text-blue-600 font-mono mt-2">{totalBallots}</div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link
          href="/admin/floors"
          className="bg-white rounded-xl p-5 border border-slate-200 hover:border-blue-600 transition-colors flex items-center justify-between group"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900 group-hover:text-blue-600">
            <Buildings className="w-4 h-4" />
            <span>Floors &amp; Projects</span>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600" />
        </Link>

        <Link
          href="/admin/results"
          className="bg-white rounded-xl p-5 border border-slate-200 hover:border-slate-900 transition-colors flex items-center justify-between group"
        >
          <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <ChartBar className="w-4 h-4" />
            <span>Vote Results</span>
          </div>
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-slate-900" />
        </Link>
      </div>

      <ConfirmModal modal={modal} onClose={() => setModal((m) => ({ ...m, open: false }))} />
    </div>
  );
}

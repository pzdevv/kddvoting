'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  Buildings,
  ArrowRight,
  PauseCircle,
} from '@phosphor-icons/react';

interface FloorItem {
  id: string;
  name: string;
  description?: string | null;
  projects: { id: string }[];
}

interface ElectionInfo {
  id: string;
  title: string;
  status: string;
}

export default function KioskFloorSelectorPage() {
  const [loading, setLoading] = useState(true);
  const [statusMessage, setStatusMessage] = useState('');
  const [election, setElection] = useState<ElectionInfo | null>(null);
  const [floors, setFloors] = useState<FloorItem[]>([]);

  const fetchFloors = useCallback(async () => {
    try {
      const res = await fetch('/api/kiosk/ballot', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) {
        setElection(data.election || null);
        setFloors([]);
        setStatusMessage(data.error || 'Voting is currently unavailable.');
        setLoading(false);
        return;
      }
      setElection(data.election);
      setFloors(data.floors || []);
      setStatusMessage('');
    } catch {
      setStatusMessage('Unable to connect to server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFloors();
  }, [fetchFloors]);

  return (
    <div className="relative min-h-screen flex flex-col justify-between p-4 md:p-6 text-slate-900 select-none overflow-hidden">
      <img
        src="/assets/circuit-h.png"
        alt=""
        aria-hidden="true"
        className="fixed top-20 left-0 w-56 -z-10 opacity-20 pointer-events-none select-none"
      />
      <img
        src="/assets/circuit-v.png"
        alt=""
        aria-hidden="true"
        className="fixed bottom-14 right-0 w-44 -z-10 opacity-20 pointer-events-none select-none"
      />

      <header className="relative z-10 max-w-4xl w-full mx-auto flex items-center justify-between bg-white/80 backdrop-blur-md border border-slate-200/80 px-5 py-3 rounded-xl mb-5 shadow-xs">
        <div className="flex items-center gap-3">
          <Link href="/">
            <img src="/logo.svg" alt="Kavya" className="h-8 w-auto object-contain" />
          </Link>
          {election && (
            <div className="hidden sm:block border-l border-slate-200 pl-3 text-xs font-bold text-slate-900">
              {election.title}
            </div>
          )}
        </div>
      </header>

      <main className="relative z-10 flex-1 flex flex-col justify-center max-w-4xl mx-auto w-full py-4 space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <img src="/assets/kdd-logo.png" alt="Kavya Discovery Day" className="h-16 w-auto object-contain" />
          <h1 className="text-2xl font-bold text-slate-900">Select Floor Kiosk</h1>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-500 text-sm">Loading...</div>
        ) : statusMessage ? (
          <div className="bg-white/90 backdrop-blur-md border border-slate-200 rounded-xl p-10 text-center max-w-md mx-auto space-y-3">
            <PauseCircle className="w-10 h-10 text-slate-700 mx-auto" />
            <p className="text-xs text-slate-600">{statusMessage}</p>
            <button
              type="button"
              onClick={fetchFloors}
              className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-md cursor-pointer"
            >
              Retry
            </button>
          </div>
        ) : floors.length === 0 ? (
          <div className="bg-white/90 backdrop-blur-md border border-slate-200 rounded-xl p-10 text-center max-w-md mx-auto text-xs text-slate-600">
            No floors with projects available.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {floors.map((floor) => (
              <Link
                key={floor.id}
                href={`/vote/${floor.id}`}
                className="group bg-white/90 backdrop-blur-md border border-slate-200 hover:border-blue-600 rounded-xl p-6 transition-all flex flex-col justify-between gap-4 shadow-xs hover:shadow-md"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Buildings className="w-6 h-6 text-blue-600" />
                    <span className="text-xs font-mono text-slate-500">
                      {floor.projects.length} projects
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
                    {floor.name}
                  </h2>
                  {floor.description && (
                    <p className="text-xs text-slate-500">{floor.description}</p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 text-xs font-semibold text-blue-600">
                  <span>Open Kiosk</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>

      <div className="relative z-10 max-w-4xl w-full mx-auto flex flex-col items-center mt-4">
        <img
          src="/assets/globe-arc.png"
          alt=""
          aria-hidden="true"
          className="w-full max-w-xl h-auto object-contain opacity-75 pointer-events-none -mb-1"
        />
        <footer className="w-full border-t border-slate-200/80 pt-3 flex items-center justify-between text-xs text-slate-600">
          <div>EVM KDD</div>
        </footer>
      </div>
    </div>
  );
}

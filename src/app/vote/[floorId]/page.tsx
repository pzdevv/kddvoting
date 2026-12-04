'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams } from 'next/navigation';
import {
  CheckCircle,
  WarningCircle,
  ArrowRight,
  ArrowCounterClockwise,
  Check,
  Buildings,
  MapPin,
  Users,
  CheckSquare,
  PauseCircle,
  Key,
} from '@phosphor-icons/react';
import { ProjectSymbolIcon } from '@/components/ProjectSymbolIcon';

function playEvmBeepSound() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.6);
  } catch {
    // Ignore audio playback errors if blocked by browser
  }
}

interface VerifiedVoter {
  id: string;
  name: string;
  type: string;
  typeLabel: string;
  code: string;
}

interface ProjectItem {
  id: string;
  title: string;
  teamName?: string | null;
  booth?: string | null;
  description?: string | null;
  symbol?: string | null;
  imageUrl?: string | null;
}

interface FloorItem {
  id: string;
  name: string;
  description?: string | null;
  projects: ProjectItem[];
}

interface ElectionInfo {
  id: string;
  title: string;
  status: string;
}

export default function FloorKioskPage() {
  const params = useParams<{ floorId: string }>();
  const floorId = params?.floorId || '';

  const [view, setView] = useState<'loading' | 'unavailable' | 'auth' | 'voting' | 'success'>('loading');
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [election, setElection] = useState<ElectionInfo | null>(null);
  const [floor, setFloor] = useState<FloorItem | null>(null);

  const [voterCodeInput, setVoterCodeInput] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [verifiedVoter, setVerifiedVoter] = useState<VerifiedVoter | null>(null);

  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<boolean>(false);

  const lastActivityRef = useRef<number>(Date.now());

  const fetchFloorBallot = useCallback(async () => {
    if (!floorId) return;
    try {
      const res = await fetch(`/api/kiosk/ballot?floorId=${encodeURIComponent(floorId)}`, {
        cache: 'no-store',
      });
      const data = await res.json();

      if (!res.ok || !data.floor) {
        setElection(data.election || null);
        setFloor(null);
        setStatusMessage(data.error || 'Floor kiosk unavailable.');
        setView('unavailable');
        return;
      }

      setElection(data.election);
      setFloor(data.floor);
      setView((prev) => (prev === 'loading' || prev === 'unavailable' ? 'auth' : prev));
    } catch {
      setStatusMessage('Unable to connect to server.');
      setView('unavailable');
    }
  }, [floorId]);

  useEffect(() => {
    fetchFloorBallot();
  }, [fetchFloorBallot]);

  useEffect(() => {
    if (view !== 'unavailable') return;
    const interval = setInterval(fetchFloorBallot, 5000);
    return () => clearInterval(interval);
  }, [view, fetchFloorBallot]);

  useEffect(() => {
    const updateActivity = () => {
      lastActivityRef.current = Date.now();
    };
    window.addEventListener('pointerdown', updateActivity, { passive: true });
    window.addEventListener('keydown', updateActivity, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', updateActivity);
      window.removeEventListener('keydown', updateActivity);
    };
  }, []);

  const resetForNextVisitor = useCallback(() => {
    setSelectedProjectId(null);
    setErrorMsg(null);
    setAuthError(null);
    setVoterCodeInput('');
    setVerifiedVoter(null);
    setSubmitting(false);
    lastActivityRef.current = Date.now();
    setView('auth');
    fetchFloorBallot();
  }, [fetchFloorBallot]);

  useEffect(() => {
    if (view !== 'voting') return;
    const interval = setInterval(() => {
      if ((Date.now() - lastActivityRef.current) / 1000 >= 60) {
        resetForNextVisitor();
      }
    }, 2000);
    return () => clearInterval(interval);
  }, [view, resetForNextVisitor]);

  useEffect(() => {
    if (view !== 'success') return;
    const timeout = setTimeout(resetForNextVisitor, 3500);
    return () => clearTimeout(timeout);
  }, [view, resetForNextVisitor]);

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (verifying || !voterCodeInput.trim() || !floorId) return;

    setVerifying(true);
    setAuthError(null);

    try {
      const res = await fetch('/api/vote/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code: voterCodeInput.trim().toUpperCase(),
          floorId,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setAuthError(data.error || 'Invalid code');
        setVerifying(false);
        return;
      }

      setVerifiedVoter(data.voter);
      setSelectedProjectId(null);
      lastActivityRef.current = Date.now();
      setView('voting');
    } catch {
      setAuthError('Network error.');
    } finally {
      setVerifying(false);
    }
  };

  const handleCastVote = async () => {
    if (submitting || !election || !verifiedVoter || !floor || !selectedProjectId) return;

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/vote/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          electionId: election.id,
          code: verifiedVoter.code,
          selections: [{ floorId: floor.id, projectId: selectedProjectId }],
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Failed to record vote.');
        setSubmitting(false);
        return;
      }

      playEvmBeepSound();
      setView('success');
    } catch {
      setErrorMsg('Network error.');
      setSubmitting(false);
    }
  };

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

      <header className="relative z-10 flex items-center justify-between bg-white/80 backdrop-blur-md border border-slate-200/80 px-5 py-3 rounded-xl mb-5 shadow-xs">
        <div className="flex items-center gap-3">
          <img src="/logo.svg" alt="Kavya" className="h-8 w-auto object-contain" />
          {floor && (
            <div className="border-l border-slate-200 pl-3 flex items-center gap-2">
              <Buildings className="w-4 h-4 text-slate-700" />
              <span className="text-sm font-bold text-slate-900">{floor.name}</span>
            </div>
          )}
        </div>

        {view === 'voting' && (
          <div className="flex items-center gap-2.5">
            {verifiedVoter && (
              <span className="px-2.5 py-1 bg-white text-slate-900 border border-slate-300 rounded-md text-xs font-mono font-bold">
                {verifiedVoter.code}
              </span>
            )}
            <button
              type="button"
              onClick={resetForNextVisitor}
              className="px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 text-xs font-medium rounded-md border border-slate-300 flex items-center gap-1.5 cursor-pointer touch-manipulation"
            >
              <ArrowCounterClockwise className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          </div>
        )}
      </header>

      <main className="relative z-10 flex-1 flex flex-col justify-center max-w-5xl mx-auto w-full py-2">
        {view === 'loading' && (
          <div className="text-center py-20 text-slate-500 text-sm font-medium">
            Loading...
          </div>
        )}

        {view === 'unavailable' && (
          <div className="bg-white/90 backdrop-blur-md border border-slate-200 rounded-xl p-10 text-center max-w-md mx-auto space-y-3">
            <PauseCircle className="w-10 h-10 text-slate-700 mx-auto" />
            <h2 className="text-xl font-bold text-slate-900">
              {election?.title || 'Floor Kiosk'}
            </h2>
            <p className="text-xs text-slate-600">{statusMessage}</p>
            <button
              type="button"
              onClick={fetchFloorBallot}
              className="mt-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-md cursor-pointer"
            >
              Retry
            </button>
          </div>
        )}

        {/* VOTER CODE AUTHENTICATION */}
        {view === 'auth' && floor && (
          <div className="bg-white/90 backdrop-blur-md border border-slate-200/90 rounded-xl p-8 max-w-md mx-auto w-full space-y-5 shadow-sm">
            <div className="flex flex-col items-center gap-3 text-center">
              <img src="/assets/kdd-logo.png" alt="Kavya Discovery Day" className="h-16 w-auto object-contain" />
              <div className="text-sm font-bold text-slate-700">{floor.name}</div>
              <div className="flex items-center gap-2">
                <Key className="w-5 h-5 text-slate-900" />
                <h1 className="text-xl font-bold text-slate-900">Enter Voter Code</h1>
              </div>
            </div>

            {authError && (
              <div className="p-3 bg-white border border-red-500 rounded-lg text-red-700 text-xs font-medium flex items-center gap-2">
                <WarningCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{authError}</span>
              </div>
            )}

            <form onSubmit={handleVerifyCode} className="space-y-4">
              <input
                type="text"
                required
                autoFocus
                value={voterCodeInput}
                onChange={(e) => setVoterCodeInput(e.target.value.toUpperCase())}
                placeholder="VSRB78"
                className="w-full px-4 py-3.5 bg-white border border-slate-300 rounded-lg text-center text-2xl font-mono font-bold tracking-widest text-slate-900 uppercase focus:outline-none focus:border-slate-900"
              />

              <button
                type="submit"
                disabled={verifying || !voterCodeInput.trim()}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer touch-manipulation"
              >
                <span>{verifying ? 'Verifying...' : 'Continue'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* SINGLE-FLOOR VOTING */}
        {view === 'voting' && floor && (
          <div className="space-y-5">
            <div className="bg-white/90 backdrop-blur-md border border-slate-200 p-5 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">{floor.name}</h1>
                {floor.description && (
                  <p className="text-xs text-slate-500 mt-0.5">{floor.description}</p>
                )}
              </div>

              {selectedProjectId && (
                <span className="px-3 py-1.5 bg-white text-slate-900 border border-slate-900 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-center">
                  <CheckCircle className="w-4 h-4 text-slate-900" weight="fill" />
                  Selected
                </span>
              )}
            </div>

            {errorMsg && (
              <div className="p-3 bg-white border border-red-500 rounded-lg text-red-700 text-xs font-medium flex items-center justify-center gap-2">
                <WarningCircle className="w-4 h-4 text-red-600 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {floor.projects.map((proj) => {
                const isSelected = selectedProjectId === proj.id;
                return (
                  <button
                    key={proj.id}
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      setSelectedProjectId((prev) => (prev === proj.id ? null : proj.id));
                    }}
                    className={`text-left rounded-xl border-2 transition-all cursor-pointer touch-manipulation flex flex-col justify-between overflow-hidden bg-white/95 backdrop-blur-sm ${
                      isSelected
                        ? 'border-blue-600 shadow-md ring-2 ring-blue-600/20'
                        : 'border-slate-200 hover:border-slate-400 shadow-xs'
                    }`}
                  >
                    <div className="w-full">
                      {proj.imageUrl ? (
                        <div className="relative w-full h-48 sm:h-52 bg-slate-100 border-b border-slate-200 overflow-hidden">
                          <img
                            src={proj.imageUrl}
                            alt={proj.title}
                            className="w-full h-full object-cover"
                          />
                          <div
                            className={`absolute top-3 right-3 w-8 h-8 rounded-md border-2 flex items-center justify-center shadow-xs ${
                              isSelected
                                ? 'bg-blue-600 border-blue-600 text-white'
                                : 'bg-white/90 border-slate-300 text-transparent'
                            }`}
                          >
                            <Check className="w-4 h-4" weight="bold" />
                          </div>
                        </div>
                      ) : null}

                      <div className="p-5 space-y-2.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-3 min-w-0">
                            {!proj.imageUrl && (
                              <div
                                className={`w-12 h-12 rounded-lg border flex items-center justify-center shrink-0 ${
                                  isSelected
                                    ? 'bg-blue-600 border-blue-600 text-white'
                                    : 'bg-white border-slate-200 text-slate-700'
                                }`}
                              >
                                <ProjectSymbolIcon symbol={proj.symbol} className="w-6 h-6" />
                              </div>
                            )}

                            <div className="min-w-0">
                              <h3 className="text-lg font-bold text-slate-900 leading-snug">
                                {proj.title}
                              </h3>
                              {(proj.teamName || proj.booth) && (
                                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-1">
                                  {proj.teamName && (
                                    <span className="inline-flex items-center gap-1">
                                      <Users className="w-3.5 h-3.5" />
                                      {proj.teamName}
                                    </span>
                                  )}
                                  {proj.booth && (
                                    <span className="inline-flex items-center gap-1 font-mono">
                                      <MapPin className="w-3.5 h-3.5" />
                                      {proj.booth}
                                    </span>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          {!proj.imageUrl && (
                            <div
                              className={`w-7 h-7 rounded-md border-2 flex items-center justify-center shrink-0 ${
                                isSelected
                                  ? 'bg-blue-600 border-blue-600 text-white'
                                  : 'bg-white border-slate-300 text-transparent'
                              }`}
                            >
                              <Check className="w-4 h-4" weight="bold" />
                            </div>
                          )}
                        </div>

                        {proj.description && (
                          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{proj.description}</p>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex justify-end pt-3 border-t border-slate-200/80">
              <button
                type="button"
                onClick={handleCastVote}
                disabled={submitting || !selectedProjectId}
                className="w-full sm:w-auto px-8 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-40 cursor-pointer touch-manipulation"
              >
                <CheckSquare className="w-4 h-4" />
                <span>{submitting ? 'Submitting...' : 'Cast Vote'}</span>
              </button>
            </div>
          </div>
        )}

        {/* SUCCESS SCREEN */}
        {view === 'success' && (
          <div className="text-center space-y-5 max-w-md mx-auto w-full py-8 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-xl p-8 shadow-sm">
            <img src="/assets/ai-head.png" alt="" aria-hidden="true" className="w-16 h-16 object-contain mx-auto" />
            <CheckCircle className="w-10 h-10 text-slate-900 mx-auto" weight="fill" />

            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
              Vote Recorded
            </h2>

            <button
              type="button"
              onClick={resetForNextVisitor}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition-colors cursor-pointer touch-manipulation"
            >
              Next Voter
            </button>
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
          {floor && <div>{floor.name}</div>}
        </footer>
      </div>
    </div>
  );
}

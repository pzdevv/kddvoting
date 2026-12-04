'use client';

import { useState, useEffect } from 'react';
import { ChartBar, ArrowsClockwise, Printer, Trophy, Trash } from '@phosphor-icons/react';
import { ProjectSymbolIcon } from '@/components/ProjectSymbolIcon';
import { ConfirmModal, type ModalState } from '@/components/admin/ConfirmModal';

export default function AdminResultsPage() {
  const [elections, setElections] = useState<any[]>([]);
  const [selectedElectionId, setSelectedElectionId] = useState<string>('');
  const [resultsData, setResultsData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmModal, setConfirmModal] = useState<ModalState>({ open: false, title: '', message: '' });
  const [modalLoading, setModalLoading] = useState(false);

  const fetchResults = async (electionId: string) => {
    if (!electionId) {
      setResultsData(null);
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/results?electionId=${electionId}`);
      if (res.ok) {
        setResultsData(await res.json());
      } else {
        setResultsData(null);
      }
    } catch (err) {
      console.error(err);
      setResultsData(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch('/api/admin/elections')
      .then((r) => r.json())
      .then((data) => {
        setElections(data);
        if (data && data.length > 0) {
          setSelectedElectionId(data[0].id);
          fetchResults(data[0].id);
        } else {
          setLoading(false);
        }
      });
  }, []);

  const handleResetVotes = () => {
    if (!selectedElectionId) return;
    setConfirmModal({
      open: true,
      title: 'Clear All Votes',
      message: 'Clear all visitor votes for this event? This cannot be undone.',
      confirmLabel: 'Clear Votes',
      variant: 'danger',
      onConfirm: async () => {
        setModalLoading(true);
        try {
          const res = await fetch(`/api/admin/results?electionId=${selectedElectionId}`, {
            method: 'DELETE',
          });
          if (res.ok) {
            fetchResults(selectedElectionId);
            setConfirmModal((m) => ({ ...m, open: false }));
          } else {
            setConfirmModal({
              open: true,
              title: 'Reset Failed',
              message: 'Failed to reset votes.',
              variant: 'alert',
            });
          }
        } finally {
          setModalLoading(false);
        }
      },
    });
  };

  const election = resultsData?.election;
  const stats = resultsData?.stats;
  const floorResults: any[] = resultsData?.floorResults || [];

  return (
    <div className="space-y-6 print:p-0">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
          <ChartBar className="w-6 h-6 text-blue-600" />
          <span>Vote Results</span>
        </h1>

        <div className="flex flex-wrap items-center gap-2">
          {elections.length > 0 && (
            <select
              value={selectedElectionId}
              onChange={(e) => {
                setSelectedElectionId(e.target.value);
                fetchResults(e.target.value);
              }}
              className="px-3 py-2 bg-white border border-slate-300 rounded-md text-xs font-medium text-slate-700 focus:outline-none"
            >
              {elections.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.title} ({e.status})
                </option>
              ))}
            </select>
          )}

          <button
            type="button"
            onClick={() => fetchResults(selectedElectionId)}
            className="p-2 bg-white border border-slate-300 hover:bg-slate-50 rounded-md text-slate-600 transition-colors cursor-pointer"
            title="Refresh results"
          >
            <ArrowsClockwise className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print</span>
          </button>

          {selectedElectionId && (stats?.totalBallots || 0) > 0 && (
            <button
              type="button"
              onClick={handleResetVotes}
              className="px-3 py-2 bg-white hover:border-red-500 text-red-600 border border-slate-300 font-medium rounded-md text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Trash className="w-3.5 h-3.5" />
              <span>Clear votes</span>
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <div className="text-center py-16 text-slate-500 text-xs">Loading vote counts...</div>
      ) : !resultsData ? (
        <div className="bg-white rounded-xl p-12 border border-slate-200 text-center text-xs text-slate-500">
          No event results available.
        </div>
      ) : (
        <div className="space-y-6">
          {/* Summary Banner */}
          <div className="bg-white rounded-xl p-5 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-900">{election?.title}</h2>
              <p className="text-xs text-slate-500 font-mono mt-0.5">
                Date: {election?.date} • Status: {election?.status}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div className="px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-center">
                <div className="text-[11px] text-slate-500">Floors</div>
                <div className="text-lg font-bold text-slate-900 font-mono">{stats?.totalFloors || 0}</div>
              </div>
              <div className="px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-center">
                <div className="text-[11px] text-slate-500">Projects</div>
                <div className="text-lg font-bold text-slate-900 font-mono">{stats?.totalProjects || 0}</div>
              </div>
              <div className="px-4 py-2.5 bg-white border border-slate-900 rounded-lg text-center">
                <div className="text-[11px] text-slate-600">Ballots</div>
                <div className="text-lg font-extrabold text-blue-600 font-mono">{stats?.totalBallots || 0}</div>
              </div>
            </div>
          </div>

          {/* Floor-by-Floor Results */}
          {floorResults.length === 0 ? (
            <div className="bg-white rounded-xl p-10 border border-slate-200 text-center text-xs text-slate-500">
              No floors configured yet.
            </div>
          ) : (
            <div className="space-y-5">
              {floorResults.map((floor) => (
                <div key={floor.floorId} className="bg-white rounded-xl p-5 border border-slate-200 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                    <div>
                      <h3 className="text-base font-bold text-slate-900">{floor.floorName}</h3>
                      {floor.floorDescription && (
                        <p className="text-xs text-slate-500">{floor.floorDescription}</p>
                      )}
                    </div>
                    <span className="text-xs font-mono text-slate-600">
                      Votes on floor: <strong>{floor.totalFloorVotes}</strong>
                    </span>
                  </div>

                  {floor.projects.length === 0 ? (
                    <p className="text-xs text-slate-500">No projects on this floor.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {floor.projects.map((proj: any) => (
                        <div
                          key={proj.id}
                          className={`p-3.5 rounded-lg border bg-white ${
                            proj.isTop ? 'border-slate-900' : 'border-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-4 mb-2">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="w-10 h-10 rounded-md bg-white border border-slate-200 text-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                                {proj.imageUrl ? (
                                  <img src={proj.imageUrl} alt={proj.title} className="w-full h-full object-cover" />
                                ) : (
                                  <ProjectSymbolIcon symbol={proj.symbol} className="w-4 h-4" />
                                )}
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-sm text-slate-900 truncate">{proj.title}</span>
                                  {proj.isTop && (
                                    <span className="px-2 py-0.5 bg-slate-900 text-white rounded-md text-[11px] font-medium inline-flex items-center gap-1">
                                      <Trophy className="w-3 h-3" />
                                      Leading
                                    </span>
                                  )}
                                </div>
                                {(proj.teamName || proj.booth) && (
                                  <div className="text-[11px] text-slate-500">
                                    {[proj.teamName, proj.booth].filter(Boolean).join(' • ')}
                                  </div>
                                )}
                              </div>
                            </div>

                            <div className="text-right font-mono shrink-0">
                              <div className="text-base font-bold text-slate-900">
                                {proj.voteCount} <span className="text-xs font-normal text-slate-500">votes</span>
                              </div>
                              <div className="text-[11px] font-semibold text-blue-600">{proj.percentage}%</div>
                            </div>
                          </div>

                          <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                proj.isTop ? 'bg-emerald-600' : 'bg-blue-600'
                              }`}
                              style={{ width: `${proj.voteCount > 0 ? Math.max(parseFloat(proj.percentage), 3) : 0}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <ConfirmModal
        modal={confirmModal}
        loading={modalLoading}
        onClose={() => setConfirmModal((m) => ({ ...m, open: false }))}
      />
    </div>
  );
}

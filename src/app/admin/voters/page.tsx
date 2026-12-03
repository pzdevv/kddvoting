'use client';

import { useState, useEffect, useCallback } from 'react';
import Papa from 'papaparse';
import {
  MagnifyingGlass,
  ArrowsClockwise,
  Prohibit,
  DownloadSimple,
} from '@phosphor-icons/react';
import { VOTER_TYPES } from '@/lib/voter-code';

interface AdminVoter {
  id: string;
  name: string;
  phone: string;
  type: string;
  typeLabel: string;
  code: string;
  hasVoted: boolean;
  votedAt: string | null;
  expiresAt: string;
  isExpired: boolean;
  createdAt: string;
  electionTitle: string;
}

interface VoterSummary {
  total: number;
  voted: number;
  notVoted: number;
  expired: number;
}

export default function AdminVotersPage() {
  const [voters, setVoters] = useState<AdminVoter[]>([]);
  const [summary, setSummary] = useState<VoterSummary>({ total: 0, voted: 0, notVoted: 0, expired: 0 });
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'voted' | 'not_voted' | 'expired'>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');

  const fetchVoters = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      if (statusFilter !== 'all') params.set('status', statusFilter);
      if (typeFilter !== 'all') params.set('type', typeFilter);

      const res = await fetch(`/api/admin/voters?${params.toString()}`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        setVoters(data.voters || []);
        setSummary(data.summary || { total: 0, voted: 0, notVoted: 0, expired: 0 });
      }
    } catch (error) {
      console.error('Failed to fetch voters:', error);
    } finally {
      setLoading(false);
    }
  }, [query, statusFilter, typeFilter]);

  useEffect(() => {
    fetchVoters();
  }, [fetchVoters]);

  const handleExpire = async (id: string) => {
    try {
      const res = await fetch('/api/admin/voters', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action: 'expire' }),
      });
      if (res.ok) {
        fetchVoters();
      }
    } catch (error) {
      console.error('Failed to expire code:', error);
    }
  };

  const handleExportCsv = () => {
    if (voters.length === 0) return;

    const rows = voters.map((v) => ({
      Code: v.code,
      Name: v.name,
      Number: v.phone,
      Type: v.typeLabel,
      Status: v.hasVoted ? 'Voted' : v.isExpired ? 'Expired' : 'Not Voted',
      'Registered At': new Date(v.createdAt).toLocaleString(),
      'Voted At': v.votedAt ? new Date(v.votedAt).toLocaleString() : '',
      'Expires At': new Date(v.expiresAt).toLocaleString(),
      Event: v.electionTitle,
    }));

    const csv = Papa.unparse(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `voters-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Voters &amp; Codes</h1>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={voters.length === 0}
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white text-xs font-medium rounded-md flex items-center gap-2 cursor-pointer"
          >
            <DownloadSimple className="w-4 h-4" />
            <span>Export CSV</span>
          </button>
          <button
            type="button"
            onClick={fetchVoters}
            className="px-3.5 py-2 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-xs font-medium rounded-md flex items-center gap-2 cursor-pointer"
          >
            <ArrowsClockwise className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Summary Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500">Total Registered</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{summary.total}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500">Voted</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{summary.voted}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500">Not Voted</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{summary.notVoted}</div>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs font-medium text-slate-500">Expired</div>
          <div className="text-2xl font-bold text-slate-900 mt-1">{summary.expired}</div>
        </div>
      </div>

      {/* Query & Filters */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <MagnifyingGlass className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Query code, name, or phone..."
            className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-slate-900"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:border-slate-900"
          >
            <option value="all">All Status</option>
            <option value="voted">Voted</option>
            <option value="not_voted">Not Voted</option>
            <option value="expired">Expired</option>
          </select>

          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 bg-white border border-slate-300 rounded-lg text-xs font-medium text-slate-700 focus:outline-none focus:border-slate-900"
          >
            <option value="all">All Types</option>
            {VOTER_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Voters Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-xs text-slate-500">Loading...</div>
        ) : voters.length === 0 ? (
          <div className="p-10 text-center text-xs text-slate-500">No voters match your query.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500 bg-white">
                  <th className="py-3 px-4">Code</th>
                  <th className="py-3 px-4">Name</th>
                  <th className="py-3 px-4">Number</th>
                  <th className="py-3 px-4">Type</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Voted At</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {voters.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/50">
                    <td className="py-3 px-4 font-mono font-bold text-slate-900">{v.code}</td>
                    <td className="py-3 px-4 font-medium text-slate-900">{v.name}</td>
                    <td className="py-3 px-4 font-mono text-slate-600">{v.phone}</td>
                    <td className="py-3 px-4 text-slate-700">{v.typeLabel}</td>
                    <td className="py-3 px-4 font-semibold">
                      {v.hasVoted ? (
                        <span className="text-slate-900">Voted</span>
                      ) : v.isExpired ? (
                        <span className="text-red-600">Expired</span>
                      ) : (
                        <span className="text-blue-600">Not Voted</span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-slate-500 font-mono">
                      {v.votedAt ? new Date(v.votedAt).toLocaleString() : '—'}
                    </td>
                    <td className="py-3 px-4 text-right">
                      {!v.hasVoted && !v.isExpired && (
                        <button
                          type="button"
                          onClick={() => handleExpire(v.id)}
                          className="px-2.5 py-1 bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 rounded text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Prohibit className="w-3.5 h-3.5" />
                          <span>Expire</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

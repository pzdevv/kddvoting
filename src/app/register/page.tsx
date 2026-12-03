'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  UserPlus,
  User,
  Phone,
  Ticket,
  Copy,
  Check,
  MagnifyingGlass,
  ArrowRight,
  WarningCircle,
} from '@phosphor-icons/react';
import { VOTER_TYPES, type VoterType } from '@/lib/voter-code';

interface RegisteredVoter {
  id: string;
  name: string;
  phone: string;
  type: string;
  typeLabel: string;
  code: string;
  hasVoted: boolean;
  votedAt: string | null;
  expiresAt: string;
  createdAt: string;
}

export default function VoterRegistrationPage() {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [type, setType] = useState<VoterType>('VISITORS');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [latestVoter, setLatestVoter] = useState<RegisteredVoter | null>(null);
  const [copied, setCopied] = useState(false);

  const [recentVoters, setRecentVoters] = useState<RegisteredVoter[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchRecent = useCallback(async (q = '') => {
    try {
      const url = q ? `/api/register?q=${encodeURIComponent(q)}` : '/api/register';
      const res = await fetch(url, { cache: 'no-store' });
      const data = await res.json();
      if (res.ok && data.voters) {
        setRecentVoters(data.voters);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    fetchRecent(searchQuery);
  }, [fetchRecent, searchQuery]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setError(null);

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, phone, type }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed');
        setSubmitting(false);
        return;
      }

      setLatestVoter(data.voter);
      setName('');
      setPhone('');
      setCopied(false);
      fetchRecent(searchQuery);
    } catch {
      setError('Network error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="relative min-h-screen text-slate-900 flex flex-col justify-between p-4 md:p-8 overflow-hidden">
      <img
        src="/assets/circuit-v.png"
        alt=""
        aria-hidden="true"
        className="fixed bottom-12 right-0 w-44 md:w-56 -z-10 opacity-25 pointer-events-none select-none"
      />

      <header className="relative z-10 max-w-5xl w-full mx-auto flex items-center justify-between bg-white/80 backdrop-blur-md border border-slate-200/80 px-5 py-3 rounded-xl mb-6 shadow-xs">
        <div className="flex items-center gap-3">
          <Link href="/">
            <img src="/logo.svg" alt="Kavya" className="h-8 w-auto object-contain" />
          </Link>
          <span className="border-l border-slate-200 pl-3 text-sm font-bold text-slate-900">
            Voter Registration
          </span>
        </div>

        <Link
          href="/vote"
          className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-md transition-colors flex items-center gap-2"
        >
          <span>Voting Kiosk</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </header>

      <main className="relative z-10 max-w-5xl w-full mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Registration Form */}
        <section className="lg:col-span-5 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-xl p-6 space-y-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2.5">
              <UserPlus className="w-5 h-5 text-slate-900" />
              <h1 className="text-lg font-bold text-slate-900">Register Voter</h1>
            </div>
            <img src="/assets/kdd-logo.png" alt="Kavya Discovery Day" className="h-9 w-auto object-contain" />
          </div>

          {error && (
            <div className="p-3 bg-white border border-red-500 rounded-lg text-red-700 text-xs font-medium flex items-center gap-2">
              <WarningCircle className="w-4 h-4 text-red-600 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="voter-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="voter-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ram Bahadur"
                  className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>
            </div>

            <div>
              <label htmlFor="voter-phone" className="block text-xs font-semibold text-slate-700 mb-1.5">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  id="voter-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="9812345678"
                  className="w-full pl-9 pr-3 py-2.5 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:border-slate-900 font-mono"
                />
              </div>
            </div>

            <div>
              <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                Visitor Type
              </span>
              <div className="grid grid-cols-2 gap-2">
                {VOTER_TYPES.map((t) => {
                  const active = type === t.value;
                  return (
                    <button
                      key={t.value}
                      type="button"
                      onClick={() => setType(t.value)}
                      className={`px-3 py-2.5 rounded-lg border text-left text-xs font-semibold transition-colors cursor-pointer flex items-center justify-between ${
                        active
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-700 border-slate-300 hover:border-slate-500'
                      }`}
                    >
                      <span className="truncate">{t.label}</span>
                      <span className={`font-mono text-[11px] ${active ? 'text-slate-300' : 'text-slate-400'}`}>
                        {t.prefix}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-lg transition-colors disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              <Ticket className="w-4 h-4" />
              <span>{submitting ? 'Generating...' : 'Generate Voter Code'}</span>
            </button>
          </form>

          {latestVoter && (
            <div className="border-2 border-slate-900 bg-white rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-500">Generated Code</span>
                <span className="text-xs font-medium text-slate-600">{latestVoter.typeLabel}</span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="text-3xl font-bold tracking-widest font-mono text-slate-900">
                  {latestVoter.code}
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(latestVoter.code)}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-medium rounded-md flex items-center gap-1.5 cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>

              <div className="text-xs text-slate-600 flex items-center justify-between border-t border-slate-100 pt-2">
                <span className="font-medium text-slate-900">{latestVoter.name}</span>
                <span className="font-mono">{latestVoter.phone}</span>
              </div>
            </div>
          )}
        </section>

        {/* Recent Registrations */}
        <section className="lg:col-span-7 bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-xl p-6 space-y-4 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-900">Recent Codes</h2>
            <div className="relative w-full sm:w-64">
              <MagnifyingGlass className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search code, name, phone..."
                className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-lg text-xs text-slate-900 focus:outline-none focus:border-slate-900"
              />
            </div>
          </div>

          {recentVoters.length === 0 ? (
            <div className="py-12 text-center text-xs text-slate-500">
              No registrations found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                    <th className="py-2.5 pr-3">Code</th>
                    <th className="py-2.5 pr-3">Name</th>
                    <th className="py-2.5 pr-3">Number</th>
                    <th className="py-2.5 pr-3">Type</th>
                    <th className="py-2.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {recentVoters.map((v) => {
                    const isExpired = !v.hasVoted && new Date(v.expiresAt) <= new Date();
                    return (
                      <tr key={v.id}>
                        <td className="py-2.5 pr-3 font-mono font-bold text-slate-900">{v.code}</td>
                        <td className="py-2.5 pr-3 font-medium text-slate-900">{v.name}</td>
                        <td className="py-2.5 pr-3 font-mono text-slate-600">{v.phone}</td>
                        <td className="py-2.5 pr-3 text-slate-600">{v.typeLabel}</td>
                        <td className="py-2.5 text-right font-semibold">
                          {v.hasVoted ? (
                            <span className="text-slate-900">Voted</span>
                          ) : isExpired ? (
                            <span className="text-red-600">Expired</span>
                          ) : (
                            <span className="text-blue-600">Active</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <div className="relative z-10 max-w-5xl w-full mx-auto flex flex-col items-center mt-8">
        <img
          src="/assets/globe-arc.png"
          alt=""
          aria-hidden="true"
          className="w-full max-w-xl h-auto object-contain opacity-75 pointer-events-none -mb-1"
        />
        <footer className="w-full text-center text-xs text-slate-600 border-t border-slate-200/80 pt-4">
          EVM KDD
        </footer>
      </div>
    </div>
  );
}

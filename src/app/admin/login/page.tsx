'use client';

import { useState } from 'react';
import { Lock, User, WarningCircle, ArrowRight } from '@phosphor-icons/react';

export default function AdminLoginPage() {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Invalid credentials');
        setLoading(false);
        return;
      }

      window.location.href = '/admin/dashboard';
    } catch {
      setError('Connection error.');
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center p-4 overflow-hidden">
      <img
        src="/assets/circuit-h.png"
        alt=""
        aria-hidden="true"
        className="fixed top-12 left-0 w-64 -z-10 opacity-25 pointer-events-none select-none"
      />
      <img
        src="/assets/circuit-v.png"
        alt=""
        aria-hidden="true"
        className="fixed bottom-8 right-0 w-44 -z-10 opacity-25 pointer-events-none select-none"
      />

      <div className="relative z-10 w-full max-w-md bg-white/85 backdrop-blur-md border border-slate-200/90 rounded-xl p-8 shadow-sm">
        <div className="text-center mb-6">
          <img
            src="/assets/kdd-logo.png"
            alt="Kavya Discovery Day"
            className="h-14 w-auto object-contain mx-auto mb-3"
          />
          <h1 className="text-2xl font-bold text-slate-900">Admin Sign In</h1>
        </div>

        {error && (
          <div className="mb-5 p-3 bg-white border border-red-500 rounded-md text-red-700 text-xs font-medium flex items-center gap-2">
            <WarningCircle className="w-4 h-4 text-red-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label htmlFor="username" className="block text-xs font-medium text-slate-700 mb-1 cursor-pointer">
              Username
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <input
                id="username"
                name="username"
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-md text-slate-900 text-xs focus:outline-none focus:border-slate-900 transition-colors"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-medium text-slate-700 mb-1 cursor-pointer">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
              <input
                id="password"
                name="password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2 bg-white border border-slate-300 rounded-md text-slate-900 text-xs focus:outline-none focus:border-slate-900 transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-md text-xs flex items-center justify-center gap-2 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {loading ? (
              <span>Signing in...</span>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}

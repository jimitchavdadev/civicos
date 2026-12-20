'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { apiFetch } from '@/lib/api';
import { saveSession } from '@/lib/auth';
import { AuthUser } from '@/lib/types';

const DEMO_ACCOUNTS = [
  { label: 'Triage Officer', email: 'triage@civicos.gov', route: '/operations' },
  { label: 'Roads Supervisor', email: 'supervisor.roads@civicos.gov', route: '/operations' },
  { label: 'Apex Contractor', email: 'contractor.apex@civicos.gov', route: '/contractor' },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('triage@civicos.gov');
  const [password, setPassword] = useState('CivicOS!2026');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function signIn(targetEmail: string, targetPassword: string, redirect = '/operations') {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<{ accessToken: string; user: AuthUser }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: targetEmail, password: targetPassword }),
      });
      saveSession(res.accessToken, res.user);
      router.push(redirect);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md space-y-6 rounded-2xl border border-slate-200 bg-white p-8 shadow-xs">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Municipal Staff Sign In</h1>
        <p className="mt-1 text-sm text-slate-600">
          Authenticate to access triage dispatch, SLA escalation controls, or contractor queues.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void signIn(email, password);
        }}
        className="space-y-4"
      >
        <div>
          <label htmlFor="login-email" className="block text-sm font-medium text-slate-700">Email</label>
          <input
            id="login-email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label htmlFor="login-password" className="block text-sm font-medium text-slate-700">Password</label>
          <input
            id="login-password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
        >
          {loading ? 'Signing in…' : 'Sign In'}
        </button>
      </form>

      <div className="border-t border-slate-200 pt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Local Seed Demo Accounts
        </p>
        <div className="mt-2 grid gap-2">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => void signIn(acc.email, 'CivicOS!2026', acc.route)}
              className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2 text-left text-xs hover:bg-slate-50"
            >
              <span className="font-semibold text-slate-800">{acc.label}</span>
              <span className="font-mono text-slate-500">{acc.email}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

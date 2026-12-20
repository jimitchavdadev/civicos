'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { Search } from '@/components/Icons';
import { CaseTimeline } from '@/components/CaseTimeline';
import { SlaCountdown } from '@/components/SlaCountdown';
import { SeverityBadge, StatusBadge } from '@/components/StatusBadge';
import { apiFetch } from '@/lib/api';
import { ServiceRequestItem } from '@/lib/types';

function TrackCaseContent() {
  const params = useSearchParams();
  const initialCode = params.get('code') ?? 'CIV-2026-0001';
  const [code, setCode] = useState(initialCode);
  const [result, setResult] = useState<ServiceRequestItem | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function lookup(trackingCode: string) {
    if (!trackingCode.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<ServiceRequestItem>(
        `/requests/track/${encodeURIComponent(trackingCode.trim())}`,
      );
      setResult(data);
    } catch (err) {
      setResult(null);
      setError(err instanceof Error ? err.message : 'Case not found');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void lookup(initialCode);
  }, [initialCode]);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Public Case Tracker</h1>
        <p className="mt-1 text-sm text-slate-600">
          Enter a CivicOS tracking code (such as <code className="font-mono">CIV-2026-0001</code>) to inspect SLA status and public audit history.
        </p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void lookup(code);
        }}
        className="flex gap-2"
      >
        <label htmlFor="track-code-input" className="sr-only">Tracking Code</label>
        <input
          id="track-code-input"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="CIV-2026-0001"
          className="flex-1 rounded-lg border border-slate-300 bg-white px-4 py-2.5 font-mono text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
        >
          <Search className="h-4 w-4" aria-hidden="true" />
          Lookup
        </button>
      </form>

      {error && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {result && (
        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-sm font-bold text-teal-800">{result.trackingCode}</span>
                <SeverityBadge severity={result.severity} />
              </div>
              <h2 className="mt-1.5 text-xl font-bold text-slate-900">{result.title}</h2>
              <p className="mt-1 text-sm text-slate-600">{result.description}</p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <StatusBadge status={result.status} />
              <SlaCountdown
                slaDueAt={result.slaDueAt}
                resolvedAt={result.resolvedAt}
                escalationLevel={result.escalationLevel}
              />
            </div>
          </div>

          <dl className="grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-slate-500">Assigned Department</dt>
              <dd className="font-medium text-slate-900">{result.department?.name ?? 'Pending triage'}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Municipal Ward</dt>
              <dd className="font-medium text-slate-900">{result.ward?.name ?? 'Unassigned'}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Location</dt>
              <dd className="font-medium text-slate-900">{result.address}</dd>
            </div>
          </dl>

          <div>
            <h3 className="mb-3 text-base font-semibold text-slate-900">Public Accountability Timeline</h3>
            <CaseTimeline events={result.events ?? []} />
          </div>
        </div>
      )}
    </div>
  );
}

export default function TrackPage() {
  return (
    <Suspense fallback={<p className="text-sm text-slate-500">Loading case tracker…</p>}>
      <TrackCaseContent />
    </Suspense>
  );
}

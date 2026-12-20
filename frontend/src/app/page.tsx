'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { PlusCircle, Search, ShieldCheck } from '@/components/Icons';
import { PublicRequestsMap } from '@/components/PublicRequestsMap';
import { RequestCard } from '@/components/RequestCard';
import { apiFetch } from '@/lib/api';
import { AnalyticsSummary, RequestCategory, ServiceRequestItem } from '@/lib/types';

export default function HomePage() {
  const [items, setItems] = useState<ServiceRequestItem[]>([]);
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | RequestCategory>('ALL');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      apiFetch<ServiceRequestItem[]>('/requests/public-board'),
      apiFetch<AnalyticsSummary>('/analytics/summary'),
    ])
      .then(([board, stats]) => {
        setItems(board);
        setSummary(stats);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Unable to load municipal board');
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(
    () =>
      categoryFilter === 'ALL'
        ? items
        : items.filter((item) => item.category === categoryFilter),
    [items, categoryFilter],
  );

  return (
    <div className="space-y-6">
      <section className="rounded-2xl bg-slate-900 px-6 py-8 text-white shadow-sm">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="inline-flex items-center gap-1.5 rounded-full bg-teal-900/80 px-3 py-1 text-xs font-medium text-teal-200">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Public Municipal Operations & Accountability Portal
            </p>
            <h1 className="text-3xl font-bold tracking-tight">
              Report civic issues, track SLA timers, and verify city repairs.
            </h1>
            <p className="text-sm text-slate-300">
              Every resident request is automatically geotagged to its ward, routed to the responsible department, and tracked against public service-level agreements.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              href="/report"
              className="inline-flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-500"
            >
              <PlusCircle className="h-4 w-4" aria-hidden="true" />
              Submit Public Request
            </Link>
            <Link
              href="/track"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              Track by Code
            </Link>
          </div>
        </div>
      </section>

      {summary && (
        <section aria-label="Citywide SLA Summary" className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <KpiCard label="Total Public Cases" value={String(summary.totalCases)} />
          <KpiCard label="Active Open Cases" value={String(summary.openCases)} />
          <KpiCard label="SLA Compliance" value={`${summary.slaComplianceRate}%`} accent="text-emerald-700" />
          <KpiCard label="Escalated Cases" value={String(summary.escalatedCases)} accent="text-rose-700" />
        </section>
      )}

      {error && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-slate-900">Live Municipal Case Map</h2>
          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by category">
            {(['ALL', 'ROADS', 'WATER', 'LIGHTING', 'WASTE', 'PARKS'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  categoryFilter === cat
                    ? 'bg-teal-700 text-white'
                    : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <PublicRequestsMap items={filtered} />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          Recent Service Requests ({filtered.length})
        </h2>
        {loading ? (
          <p className="text-sm text-slate-500">Loading municipal cases…</p>
        ) : filtered.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
            No public requests match this category filter.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.map((item) => (
              <RequestCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function KpiCard({ label, value, accent = 'text-slate-900' }: { label: string; value: string; accent?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className={`mt-1 text-2xl font-bold ${accent}`}>{value}</p>
    </div>
  );
}

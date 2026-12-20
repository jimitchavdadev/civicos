'use client';

import { useEffect, useState } from 'react';
import { apiFetch } from '@/lib/api';
import { AnalyticsSummary } from '@/lib/types';

export default function AnalyticsPage() {
  const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<AnalyticsSummary>('/analytics/summary')
      .then(setSummary)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load scorecard'));
  }, []);

  if (error) {
    return (
      <div role="alert" className="rounded-lg bg-rose-50 p-4 text-sm text-rose-800">
        {error}
      </div>
    );
  }

  if (!summary) {
    return <p className="text-sm text-slate-500">Computing municipal accountability metrics…</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Department SLA & Accountability Scorecard</h1>
        <p className="text-sm text-slate-600">
          Live municipal throughput, SLA compliance rates, and escalation tracking across departments.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <StatBox label="SLA Compliance" value={`${summary.slaComplianceRate}%`} />
        <StatBox label="Avg Resolution Time" value={`${summary.avgResolutionHours} hrs`} />
        <StatBox label="Open Overdue" value={String(summary.openOverdueCases)} />
        <StatBox label="Total Escalations" value={String(summary.escalatedCases)} />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">Performance by Department</h2>
        <div className="space-y-4">
          {summary.byDepartment.map((dept) => (
            <div key={dept.departmentCode} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-900">{dept.departmentName}</span>
                <span className="text-xs text-slate-600">
                  {dept.resolvedCases}/{dept.totalCases} resolved · {dept.slaComplianceRate}% within SLA
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-teal-600 transition-all"
                  style={{ width: `${dept.slaComplianceRate}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <p className="text-xs font-medium text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

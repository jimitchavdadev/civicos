'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { AlertCircle, RefreshCw, UserPlus } from '@/components/Icons';
import { OperationsModal } from '@/components/OperationsModal';
import { SlaCountdown } from '@/components/SlaCountdown';
import { SeverityBadge, StatusBadge } from '@/components/StatusBadge';
import { apiFetch } from '@/lib/api';
import { getStoredUser } from '@/lib/auth';
import { AuthUser, ServiceRequestItem } from '@/lib/types';

interface ContractorOption {
  id: string;
  fullName: string;
  email: string;
}

export default function OperationsPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [requests, setRequests] = useState<ServiceRequestItem[]>([]);
  const [contractors, setContractors] = useState<ContractorOption[]>([]);
  const [selected, setSelected] = useState<ServiceRequestItem | null>(null);
  const [slaMessage, setSlaMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  async function loadQueue() {
    setLoading(true);
    setError(null);
    try {
      const [reqs, ctors] = await Promise.all([
        apiFetch<ServiceRequestItem[]>('/requests', { auth: true }),
        apiFetch<ContractorOption[]>('/auth/contractors', { auth: true }),
      ]);
      setRequests(reqs);
      setContractors(ctors);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load operations queue');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const current = getStoredUser();
    setUser(current);
    if (current && current.role !== 'CITIZEN' && current.role !== 'CONTRACTOR') {
      void loadQueue();
    } else {
      setLoading(false);
    }
  }, []);

  async function handleRunSlaCheck() {
    try {
      const res = await apiFetch<{ escalatedCount: number; escalatedCodes: string[] }>(
        '/sla/evaluate',
        { method: 'POST', auth: true },
      );
      setSlaMessage(
        res.escalatedCount > 0
          ? `Escalated ${res.escalatedCount} overdue case(s): ${res.escalatedCodes.join(', ')}`
          : 'All active cases are currently within SLA thresholds.',
      );
      await loadQueue();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'SLA evaluation requires supervisor or admin role');
    }
  }

  if (!user || user.role === 'CITIZEN' || user.role === 'CONTRACTOR') {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-amber-600" aria-hidden="true" />
        <h1 className="mt-3 text-xl font-bold text-slate-900">Municipal Staff Access Required</h1>
        <p className="mt-2 text-sm text-slate-600">
          Sign in as a Triage Officer, Department Supervisor, or City Admin to dispatch work orders and run SLA escalations.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-block rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
        >
          Go to Staff Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Operations Triage & Dispatch</h1>
          <p className="text-sm text-slate-600">
            Prioritized by escalation level and nearest SLA deadline.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={handleRunSlaCheck}
            className="rounded-lg border border-rose-300 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-800 hover:bg-rose-100"
          >
            Evaluate SLA Breaches
          </button>
          <button
            type="button"
            onClick={() => void loadQueue()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Refresh
          </button>
        </div>
      </div>

      {slaMessage && (
        <div role="status" className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-3 text-sm text-teal-900">
          {slaMessage}
        </div>
      )}
      {error && (
        <div role="alert" className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading active municipal queue…</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-xs">
          <table className="min-w-full divide-y divide-slate-200 text-sm">
            <thead className="bg-slate-50 text-left text-xs font-semibold uppercase text-slate-600">
              <tr>
                <th className="px-4 py-3">Case</th>
                <th className="px-4 py-3">Department & Ward</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">SLA Timer</th>
                <th className="px-4 py-3 text-right">Dispatch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {requests.map((req) => (
                <tr key={req.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-bold text-teal-800">{req.trackingCode}</span>
                      <SeverityBadge severity={req.severity} />
                    </div>
                    <p className="mt-1 font-medium text-slate-900">{req.title}</p>
                    <p className="text-xs text-slate-500">{req.address}</p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-700">
                    <p className="font-medium">{req.department?.name ?? 'Unassigned'}</p>
                    <p className="text-slate-500">{req.ward?.name ?? 'Outside mapped ward'}</p>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={req.status} />
                  </td>
                  <td className="px-4 py-3">
                    <SlaCountdown
                      slaDueAt={req.slaDueAt}
                      resolvedAt={req.resolvedAt}
                      escalationLevel={req.escalationLevel}
                    />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelected(req)}
                      disabled={req.status === 'RESOLVED' || req.status === 'CLOSED'}
                      className="inline-flex items-center gap-1 rounded-md bg-teal-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-teal-800 disabled:opacity-40"
                    >
                      <UserPlus className="h-3.5 w-3.5" aria-hidden="true" />
                      Assign
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selected && (
        <OperationsModal
          requestItem={selected}
          contractors={contractors}
          onClose={() => setSelected(null)}
          onSuccess={() => {
            setSelected(null);
            void loadQueue();
          }}
        />
      )}
    </div>
  );
}

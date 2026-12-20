'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Wrench } from '@/components/Icons';
import { apiFetch } from '@/lib/api';
import { getStoredUser } from '@/lib/auth';
import { AuthUser, WorkOrderItem, WorkOrderStatus } from '@/lib/types';

export default function ContractorPage() {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [orders, setOrders] = useState<WorkOrderItem[]>([]);
  const [notesByOrder, setNotesByOrder] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function loadOrders() {
    setLoading(true);
    try {
      const data = await apiFetch<WorkOrderItem[]>('/work-orders', { auth: true });
      setOrders(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load work orders');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const current = getStoredUser();
    setUser(current);
    if (current && current.role !== 'CITIZEN') {
      void loadOrders();
    } else {
      setLoading(false);
    }
  }, []);

  async function updateStatus(orderId: string, status: WorkOrderStatus) {
    setError(null);
    try {
      await apiFetch(`/work-orders/${orderId}`, {
        method: 'PATCH',
        auth: true,
        body: JSON.stringify({
          status,
          completionNotes: notesByOrder[orderId] || undefined,
        }),
      });
      await loadOrders();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update work order');
    }
  }

  if (!user || user.role === 'CITIZEN') {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <Wrench className="mx-auto h-8 w-8 text-teal-700" aria-hidden="true" />
        <h1 className="mt-3 text-xl font-bold text-slate-900">Contractor Queue</h1>
        <p className="mt-2 text-sm text-slate-600">
          Sign in with a Contractor or Supervisor account to manage field work orders.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-block rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white"
        >
          Sign In
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Contractor Field Work Orders</h1>
        <p className="text-sm text-slate-600">
          Update field progress and submit completion evidence to resolve municipal cases.
        </p>
      </div>

      {error && (
        <div role="alert" className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading assigned work orders…</p>
      ) : orders.length === 0 ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500">
          No work orders assigned yet.
        </p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {orders.map((wo) => (
            <article key={wo.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-teal-800">
                  {wo.request?.trackingCode ?? wo.requestId}
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-800">
                  {wo.status}
                </span>
              </div>
              <h2 className="font-semibold text-slate-900">{wo.request?.title}</h2>
              <p className="text-xs text-slate-500">{wo.request?.address}</p>
              <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{wo.instructions}</p>

              {wo.status !== 'COMPLETED' && (
                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <label htmlFor={`notes-${wo.id}`} className="block text-xs font-medium text-slate-600">
                    Field / Resolution Notes
                  </label>
                  <input
                    id={`notes-${wo.id}`}
                    value={notesByOrder[wo.id] ?? ''}
                    onChange={(e) =>
                      setNotesByOrder((prev) => ({ ...prev, [wo.id]: e.target.value }))
                    }
                    placeholder="Describe repair completed or on-site findings"
                    className="w-full rounded-lg border border-slate-300 px-3 py-1.5 text-sm"
                  />
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => void updateStatus(wo.id, 'ON_SITE')}
                      className="rounded-md border border-sky-300 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-800"
                    >
                      Mark On Site
                    </button>
                    <button
                      type="button"
                      onClick={() => void updateStatus(wo.id, 'COMPLETED')}
                      className="rounded-md bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800"
                    >
                      Mark Completed
                    </button>
                  </div>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

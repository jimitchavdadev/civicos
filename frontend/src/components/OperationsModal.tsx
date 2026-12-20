'use client';

import { useState } from 'react';
import { apiFetch } from '@/lib/api';
import { ServiceRequestItem } from '@/lib/types';

interface ContractorOption {
  id: string;
  fullName: string;
  email: string;
}

interface OperationsModalProps {
  requestItem: ServiceRequestItem;
  contractors: ContractorOption[];
  onClose: () => void;
  onSuccess: () => void;
}

export function OperationsModal({
  requestItem,
  contractors,
  onClose,
  onSuccess,
}: OperationsModalProps) {
  const [contractorId, setContractorId] = useState(contractors[0]?.id ?? '');
  const [instructions, setInstructions] = useState(
    `Inspect ${requestItem.address} and resolve ${requestItem.category.toLowerCase()} issue.`,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await apiFetch('/work-orders', {
        method: 'POST',
        auth: true,
        body: JSON.stringify({
          requestId: requestItem.id,
          contractorId,
          instructions,
        }),
      });
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to assign contractor');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="assign-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
    >
      <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-xl">
        <h2 id="assign-modal-title" className="text-lg font-semibold text-slate-900">
          Assign Contractor · {requestItem.trackingCode}
        </h2>
        <p className="mt-1 text-sm text-slate-600">{requestItem.title}</p>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label htmlFor="contractor-select" className="block text-sm font-medium text-slate-700">
              Contractor
            </label>
            <select
              id="contractor-select"
              value={contractorId}
              onChange={(e) => setContractorId(e.target.value)}
              required
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {contractors.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.fullName} ({c.email})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="wo-instructions" className="block text-sm font-medium text-slate-700">
              Field Dispatch Instructions
            </label>
            <textarea
              id="wo-instructions"
              rows={3}
              required
              minLength={5}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          {error && (
            <p role="alert" className="rounded-md bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || !contractorId}
              className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800 disabled:opacity-50"
            >
              {saving ? 'Dispatching…' : 'Dispatch Work Order'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

import Link from 'next/link';
import { CheckCircle2 } from '@/components/Icons';
import { ServiceRequestItem } from '@/lib/types';

export function ReportSuccessCard({
  created,
  onReset,
}: {
  created: ServiceRequestItem;
  onReset: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl rounded-2xl border border-emerald-200 bg-white p-8 shadow-xs">
      <div className="flex items-center gap-3 text-emerald-700">
        <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        <h1 className="text-2xl font-bold">Request Submitted & Routed</h1>
      </div>
      <p className="mt-3 text-sm text-slate-600">
        Save your tracking code to follow department assignment, SLA timers, and field resolution updates.
      </p>
      <div className="mt-5 rounded-xl bg-slate-50 p-4 border border-slate-200 space-y-1">
        <p className="text-xs text-slate-500">Tracking Code</p>
        <p className="font-mono text-2xl font-bold text-teal-800">{created.trackingCode}</p>
        <p className="text-xs text-slate-600">
          Routed Department: <strong>{created.department?.name ?? 'Central Intake'}</strong>
          {created.ward ? ` · ${created.ward.name}` : ''}
        </p>
      </div>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link
          href={`/track?code=${created.trackingCode}`}
          className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-semibold text-white hover:bg-teal-800"
        >
          Track This Case
        </Link>
        <button
          type="button"
          onClick={onReset}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700"
        >
          Submit Another Request
        </button>
      </div>
    </div>
  );
}

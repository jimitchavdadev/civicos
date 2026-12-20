import Link from 'next/link';
import { MapPin } from '@/components/Icons';
import { CATEGORY_LABELS } from '@/lib/format';
import { ServiceRequestItem } from '@/lib/types';
import { SlaCountdown } from './SlaCountdown';
import { SeverityBadge, StatusBadge } from './StatusBadge';

export function RequestCard({ item }: { item: ServiceRequestItem }) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-teal-300">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="font-mono text-xs font-semibold text-teal-800 bg-teal-50 px-2 py-0.5 rounded">
            {item.trackingCode}
          </span>
          <SeverityBadge severity={item.severity} />
        </div>
        <StatusBadge status={item.status} />
      </div>

      <h3 className="mt-2.5 text-base font-semibold text-slate-900">
        <Link href={`/track?code=${item.trackingCode}`} className="hover:text-teal-700">
          {item.title}
        </Link>
      </h3>

      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
        <span>{item.department?.name ?? CATEGORY_LABELS[item.category]}</span>
        {item.ward && <span>{item.ward.name}</span>}
        <span className="inline-flex items-center gap-1">
          <MapPin className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
          {item.address}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5">
        <SlaCountdown
          slaDueAt={item.slaDueAt}
          resolvedAt={item.resolvedAt}
          escalationLevel={item.escalationLevel}
        />
        <Link
          href={`/track?code=${item.trackingCode}`}
          className="text-xs font-semibold text-teal-700 hover:underline"
        >
          View timeline →
        </Link>
      </div>
    </article>
  );
}

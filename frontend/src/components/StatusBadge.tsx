import { AlertTriangle, CheckCircle2, Clock, ShieldAlert } from '@/components/Icons';
import { severityColorClass, statusColorClass } from '@/lib/format';
import { RequestSeverity, RequestStatus } from '@/lib/types';

export function StatusBadge({ status }: { status: RequestStatus }) {
  const Icon =
    status === 'RESOLVED' || status === 'CLOSED'
      ? CheckCircle2
      : status === 'ESCALATED'
        ? ShieldAlert
        : status === 'TRIAGED'
          ? AlertTriangle
          : Clock;

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${statusColorClass(status)}`}
    >
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{status.replace('_', ' ')}</span>
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: RequestSeverity }) {
  return (
    <span
      className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${severityColorClass(severity)}`}
    >
      {severity}
    </span>
  );
}

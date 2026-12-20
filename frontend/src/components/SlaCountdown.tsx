import { Timer } from '@/components/Icons';
import { formatRelativeSla } from '@/lib/format';

export function SlaCountdown({
  slaDueAt,
  resolvedAt,
  escalationLevel = 0,
}: {
  slaDueAt: string;
  resolvedAt?: string | null;
  escalationLevel?: number;
}) {
  const { label, isBreached } = formatRelativeSla(slaDueAt, resolvedAt);

  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-medium ${
        isBreached ? 'text-rose-700 font-semibold' : 'text-slate-600'
      }`}
    >
      <Timer className="h-3.5 w-3.5" aria-hidden="true" />
      <span>{label}</span>
      {escalationLevel > 0 && (
        <span className="ml-1 rounded bg-rose-100 px-1.5 py-0.5 text-[10px] font-bold text-rose-800">
          L{escalationLevel}
        </span>
      )}
    </span>
  );
}

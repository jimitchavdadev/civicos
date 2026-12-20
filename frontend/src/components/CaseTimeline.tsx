import { CaseEventItem } from '@/lib/types';

export function CaseTimeline({ events }: { events: CaseEventItem[] }) {
  if (events.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-slate-300 p-4 text-sm text-slate-500">
        No public audit events recorded yet.
      </p>
    );
  }

  return (
    <ol className="relative space-y-4 border-l-2 border-teal-200 pl-5">
      {events.map((ev) => (
        <li key={ev.id} className="relative">
          <span
            aria-hidden="true"
            className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white bg-teal-600"
          />
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-slate-800">{ev.eventType.replace('_', ' ')}</span>
            <span>·</span>
            <span>{ev.actorRole}</span>
            <span>·</span>
            <time dateTime={ev.createdAt}>{new Date(ev.createdAt).toLocaleString()}</time>
          </div>
          <p className="mt-1 text-sm text-slate-700">{ev.summary}</p>
        </li>
      ))}
    </ol>
  );
}

import { RequestCategory, RequestSeverity, RequestStatus } from './types';

export const CATEGORY_LABELS: Record<RequestCategory, string> = {
  ROADS: 'Roads & Transportation',
  WATER: 'Water & Sanitation',
  LIGHTING: 'Street Lighting & Power',
  WASTE: 'Waste & Street Cleaning',
  PARKS: 'Parks & Urban Forestry',
};

export function formatRelativeSla(slaDueAt: string, resolvedAt?: string | null): {
  label: string;
  isBreached: boolean;
} {
  if (resolvedAt) {
    return { label: 'Resolved', isBreached: false };
  }
  const diffMs = new Date(slaDueAt).getTime() - Date.now();
  const absHours = Math.abs(diffMs) / 3600000;
  if (diffMs < 0) {
    return {
      label: absHours >= 1 ? `${Math.round(absHours)}h overdue` : 'Just breached',
      isBreached: true,
    };
  }
  if (absHours < 1) {
    return { label: `${Math.max(1, Math.round(diffMs / 60000))}m left`, isBreached: false };
  }
  return { label: `${Math.round(absHours)}h remaining`, isBreached: false };
}

export function statusColorClass(status: RequestStatus): string {
  switch (status) {
    case 'RESOLVED':
    case 'CLOSED':
      return 'bg-emerald-50 text-emerald-800 border-emerald-200';
    case 'ESCALATED':
    case 'REJECTED':
      return 'bg-rose-50 text-rose-800 border-rose-200';
    case 'IN_PROGRESS':
    case 'ASSIGNED':
      return 'bg-sky-50 text-sky-800 border-sky-200';
    case 'TRIAGED':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    default:
      return 'bg-slate-100 text-slate-800 border-slate-200';
  }
}

export function severityColorClass(severity: RequestSeverity): string {
  switch (severity) {
    case 'CRITICAL':
      return 'bg-rose-600 text-white';
    case 'HIGH':
      return 'bg-orange-600 text-white';
    case 'MEDIUM':
      return 'bg-amber-500 text-slate-950';
    default:
      return 'bg-slate-200 text-slate-800';
  }
}

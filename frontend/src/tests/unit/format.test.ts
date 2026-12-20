import { describe, expect, it } from 'vitest';
import { formatRelativeSla, statusColorClass } from '@/lib/format';

describe('formatRelativeSla', () => {
  it('returns Resolved when resolvedAt is set', () => {
    const res = formatRelativeSla('2026-01-01T00:00:00Z', '2026-01-01T01:00:00Z');
    expect(res).toEqual({ label: 'Resolved', isBreached: false });
  });

  it('flags overdue dates as breached', () => {
    const past = new Date(Date.now() - 4 * 3600 * 1000).toISOString();
    const res = formatRelativeSla(past);
    expect(res.isBreached).toBe(true);
    expect(res.label).toContain('overdue');
  });

  it('computes remaining hours for active SLAs', () => {
    const future = new Date(Date.now() + 10 * 3600 * 1000).toISOString();
    const res = formatRelativeSla(future);
    expect(res.isBreached).toBe(false);
    expect(res.label).toContain('remaining');
  });
});

describe('statusColorClass', () => {
  it('maps ESCALATED to rose alert styling', () => {
    expect(statusColorClass('ESCALATED')).toContain('rose');
  });
});

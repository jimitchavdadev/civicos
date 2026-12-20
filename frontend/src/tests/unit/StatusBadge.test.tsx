import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SeverityBadge, StatusBadge } from '@/components/StatusBadge';

describe('StatusBadge & SeverityBadge', () => {
  it('renders readable status label', () => {
    render(React.createElement(StatusBadge, { status: 'IN_PROGRESS' }));
    expect(screen.getByText('IN PROGRESS')).toBeInTheDocument();
  });

  it('renders severity badge text', () => {
    render(React.createElement(SeverityBadge, { severity: 'CRITICAL' }));
    expect(screen.getByText('CRITICAL')).toBeInTheDocument();
  });
});

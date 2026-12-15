// @vitest-environment jsdom
/**
 * InlineRoleSelect - Phase 4 B3 component tests.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, fireEvent, act } from '@testing-library/react';
import { InlineRoleSelect } from '@/components/users/inline-role-select';

// `sonner` toasts get rendered into a portal we don't mount; stub.
vi.mock('sonner', () => ({
  toast: { error: vi.fn(), success: vi.fn(), message: vi.fn() },
}));

describe('InlineRoleSelect', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('renders a read-only badge when canAssign is false', () => {
    render(
      <InlineRoleSelect
        userId="u-1"
        currentRole="editor"
        canAssign={false}
        onChange={vi.fn()}
      />,
    );
    // Read-only path renders a span, NOT a select.
    expect(screen.queryByRole('combobox')).toBeNull();
    expect(screen.getByText('Editor')).toBeInTheDocument();
  });

  it('selecting a different role calls onChange with the new slug', async () => {
    const onChange = vi.fn().mockResolvedValue(undefined);
    render(
      <InlineRoleSelect userId="u-1" currentRole="viewer" canAssign onChange={onChange} />,
    );
    const select = screen.getByRole('combobox') as HTMLSelectElement;
    expect(select.value).toBe('viewer');

    await act(async () => {
      fireEvent.change(select, { target: { value: 'admin' } });
    });

    expect(onChange).toHaveBeenCalledWith('admin');
    // Optimistic value reflected immediately
    expect(select.value).toBe('admin');
  });
});


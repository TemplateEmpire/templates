// @vitest-environment jsdom
/**
 * Phase 4 B5 - ActionFilter / ActionFilterPills component tests.
 *
 * Covers the open-toggle-emit cycle and the per-pill remove affordance.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  cleanup,
  render,
  screen,
  fireEvent,
  waitFor,
  act,
} from '@testing-library/react';
import {
  ActionFilter,
  ActionFilterPills,
} from '@/components/audit/action-filter';

const ACTIONS = [
  'user.login',
  'user.logout',
  'data.exported',
  'data.imported',
  'audit.exported',
];

describe('ActionFilter', () => {
  afterEach(() => {
    cleanup();
  });

  it('opens the popover, toggles a slug, and emits the new selection', async () => {
    const onChange = vi.fn();
    render(<ActionFilter options={ACTIONS} value={[]} onChange={onChange} />);

    fireEvent.click(screen.getByRole('button', { name: /filter by action/i }));

    const userLogin = (await waitFor(() =>
      document.querySelector<HTMLButtonElement>(
        '[data-slot="audit-action-filter-option"]',
      ),
    )) as HTMLButtonElement;
    expect(userLogin).toBeTruthy();

    // Find and click the user.login option specifically (text match).
    const allOptions = document.querySelectorAll<HTMLButtonElement>(
      '[data-slot="audit-action-filter-option"]',
    );
    const target = Array.from(allOptions).find((b) =>
      b.textContent?.includes('user.login'),
    );
    expect(target).toBeTruthy();

    await act(async () => {
      fireEvent.click(target!);
    });

    expect(onChange).toHaveBeenCalledWith(['user.login']);
  });

  it('renders a count badge when the selection is non-empty', () => {
    render(
      <ActionFilter
        options={ACTIONS}
        value={['user.login', 'data.exported']}
        onChange={() => undefined}
      />,
    );
    const trigger = screen.getByRole('button', { name: /filter by action/i });
    expect(trigger.textContent).toContain('2');
  });
});

describe('ActionFilterPills', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders nothing when value is empty', () => {
    const { container } = render(
      <ActionFilterPills value={[]} onRemove={() => undefined} />,
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders one pill per slug and fires onRemove with the clicked slug', () => {
    const onRemove = vi.fn();
    render(
      <ActionFilterPills
        value={['user.login', 'data.exported']}
        onRemove={onRemove}
      />,
    );
    const removeBtn = screen.getByRole('button', { name: /remove user\.login/i });
    fireEvent.click(removeBtn);
    expect(onRemove).toHaveBeenCalledWith('user.login');
  });
});


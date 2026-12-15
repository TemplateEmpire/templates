// @vitest-environment jsdom
/**
 * DateRangeFilter - Phase 4 B3 component test.
 *
 * The popover is portalled by Radix; `findByRole` waits for the asynchronous
 * mount before asserting. We don't test trigger styling here - that's covered
 * by visual review.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import { DateRangeFilter } from '@/components/data-table/DateRangeFilter';

describe('DateRangeFilter', () => {
  afterEach(() => {
    cleanup();
  });

  it('applying a date range fires onApply with the from + to values', async () => {
    const onApply = vi.fn();
    render(
      <DateRangeFilter
        label="Created"
        fromValue=""
        toValue=""
        onApply={onApply}
      />,
    );

    // Open the popover. The trigger has aria-label "Filter by Created".
    fireEvent.click(screen.getByRole('button', { name: /filter by created/i }));

    // Wait for the portalled popover content to mount, then locate the From
    // input via its surrounding label.
    const fromInput = (await waitFor(() =>
      document.querySelector<HTMLInputElement>('[data-slot="data-table-date-filter-from"]'),
    )) as HTMLInputElement;
    const toInput = document.querySelector<HTMLInputElement>(
      '[data-slot="data-table-date-filter-to"]',
    ) as HTMLInputElement;
    expect(fromInput).toBeTruthy();

    await act(async () => {
      fireEvent.change(fromInput, { target: { value: '2026-04-01' } });
      fireEvent.change(toInput, { target: { value: '2026-04-30' } });
    });

    const applyBtn = document.querySelector<HTMLButtonElement>(
      '[data-slot="data-table-date-filter-apply"]',
    ) as HTMLButtonElement;
    await act(async () => {
      fireEvent.click(applyBtn);
    });

    expect(onApply).toHaveBeenCalledWith({ from: '2026-04-01', to: '2026-04-30' });
  });
});


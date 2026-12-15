// @vitest-environment jsdom
/**
 * Phase 4 B8 - <Breadcrumbs> component + auto-derive helper tests.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';

import { Breadcrumbs } from '@/components/layout/breadcrumbs';
import { deriveBreadcrumbs } from '@/lib/breadcrumbs/auto';

afterEach(() => {
  cleanup();
});

describe('<Breadcrumbs>', () => {
  it('renders Home + items with the last item marked aria-current', () => {
    render(
      <Breadcrumbs
        items={[
          { label: 'Users', href: '/users' },
          { label: 'Import' },
        ]}
      />,
    );

    // The single nav holds two ordered lists (desktop + mobile collapsed).
    // Searching by aria-current targets the canonical "current page" cell.
    const current = screen.getAllByText('Import').find(
      (el) => el.closest('[aria-current="page"]') !== null,
    );
    expect(current).toBeTruthy();

    // Linked Users crumb visible at least once with the right href.
    const usersLinks = screen.getAllByRole('link', { name: 'Users' });
    expect(usersLinks.length).toBeGreaterThanOrEqual(1);
    expect(usersLinks[0]).toHaveAttribute('href', '/users');
  });

  it('returns null when items is empty', () => {
    const { container } = render(<Breadcrumbs items={[]} />);
    expect(container.firstChild).toBeNull();
  });

  it('mobile branch collapses to ellipsis when more than 2 items are supplied', () => {
    const { container } = render(
      <Breadcrumbs
        items={[
          { label: 'Users', href: '/users' },
          { label: 'Cohorts', href: '/users/cohorts' },
          { label: 'Imports' },
        ]}
      />,
    );

    // Two <ol>s are rendered: the second is the mobile branch (sm:hidden).
    const ols = container.querySelectorAll('ol');
    expect(ols.length).toBe(2);
    const mobileOl = ols[1]!;
    // The collapsed branch SHOULD render an ellipsis literal.
    expect(within(mobileOl as HTMLElement).getByText('\u2026')).toBeTruthy();
    // It should NOT render the middle "Cohorts" crumb.
    expect(
      within(mobileOl as HTMLElement).queryByText('Cohorts'),
    ).toBeNull();
    // The current page label remains visible on mobile.
    expect(within(mobileOl as HTMLElement).getByText('Imports')).toBeTruthy();
  });
});

describe('deriveBreadcrumbs', () => {
  it('returns an empty array for the root path', () => {
    expect(deriveBreadcrumbs('/')).toEqual([]);
    expect(deriveBreadcrumbs('')).toEqual([]);
  });

  it('skips Next.js route-group segments and title-cases each crumb', () => {
    const items = deriveBreadcrumbs('/(dashboard)/users/cohorts/imports');
    expect(items).toEqual([
      { label: 'Users', href: '/users' },
      { label: 'Cohorts', href: '/users/cohorts' },
      { label: 'Imports' },
    ]);
  });

  it('translates dash-cased segments into sentence-case labels', () => {
    const items = deriveBreadcrumbs('/audit-log');
    expect(items).toEqual([{ label: 'Audit log' }]);
  });

  it('marks only the last item as current (no href)', () => {
    const items = deriveBreadcrumbs('/users/123/edit');
    expect(items).toHaveLength(3);
    expect(items[0]?.href).toBe('/users');
    expect(items[1]?.href).toBe('/users/123');
    expect(items[2]?.href).toBeUndefined();
  });
});


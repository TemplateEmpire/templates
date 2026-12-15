// @vitest-environment jsdom
/**
 * Phase 4 B5 - DiffView component tests.
 *
 * Covers primitives, arrays, plain objects, nested objects, large strings,
 * mixed-shape edge cases (object -> primitive), and the `isDiffShape` helper.
 */
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { DiffView, isDiffShape } from '@/components/audit/diff-view';

describe('DiffView', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders a primitive string change as red - line and green + line', () => {
    const { container } = render(<DiffView from="alpha" to="beta" />);
    const html = container.innerHTML;
    expect(html).toContain('alpha');
    expect(html).toContain('beta');
    // Both old and new render under the primitive slot.
    const slots = container.querySelectorAll('[data-slot="diff-primitive"]');
    expect(slots.length).toBeGreaterThanOrEqual(1);
  });

  it('renders boolean -> boolean change with both values', () => {
    const { container } = render(<DiffView from={false} to={true} />);
    const html = container.innerHTML;
    expect(html).toContain('false');
    expect(html).toContain('true');
  });

  it('renders an array change as per-index entries', () => {
    const { container } = render(
      <DiffView from={['a', 'b', 'c']} to={['a', 'B', 'c', 'd']} />,
    );
    const html = container.innerHTML;
    // [1] changed b -> B, [3] added 'd'. [0] and [2] unchanged are omitted.
    expect(html).toContain('[1]');
    expect(html).toContain('[3]');
    expect(html).not.toContain('[0]');
    expect(html).not.toContain('[2]');
  });

  it('renders an object change showing only the changed key', () => {
    const { container } = render(
      <DiffView
        from={{ name: 'Alice', role: 'viewer', email: 'a@example.com' }}
        to={{ name: 'Alice', role: 'admin', email: 'a@example.com' }}
      />,
    );
    const html = container.innerHTML;
    expect(html).toContain('role');
    expect(html).toContain('viewer');
    expect(html).toContain('admin');
    // Unchanged keys must NOT render.
    expect(html).not.toContain('email');
    expect(html).not.toContain('a@example.com');
  });

  it('renders nested object diffs recursively, only the changed leaf surfaces', () => {
    const { container } = render(
      <DiffView
        from={{ profile: { city: 'London', zip: 'EC1' } }}
        to={{ profile: { city: 'Berlin', zip: 'EC1' } }}
      />,
    );
    const html = container.innerHTML;
    expect(html).toContain('profile');
    expect(html).toContain('city');
    expect(html).toContain('London');
    expect(html).toContain('Berlin');
    // `zip` is unchanged so it must NOT render.
    expect(html).not.toContain('zip');
  });

  it('renders large strings inside <pre> for word-wrap', () => {
    const longFrom = 'a'.repeat(220);
    const longTo = 'b'.repeat(220);
    const { container } = render(<DiffView from={longFrom} to={longTo} />);
    const pres = container.querySelectorAll('pre');
    expect(pres.length).toBeGreaterThan(0);
  });

  it('renders "No changes recorded" when both sides are deeply equal', () => {
    const same = { a: 1, b: { c: 2 } };
    const { container } = render(<DiffView from={same} to={same} />);
    expect(container.textContent).toContain('No changes recorded');
  });

  it('handles mixed shape (object -> primitive) by falling back to primitive renderer', () => {
    const { container } = render(
      <DiffView from={{ a: 1 }} to="replaced" />,
    );
    const html = container.innerHTML;
    expect(html).toContain('replaced');
  });

  it('isDiffShape returns true only for objects with both from + to keys', () => {
    expect(isDiffShape({ from: 1, to: 2 })).toBe(true);
    expect(isDiffShape({ from: null, to: null })).toBe(true);
    expect(isDiffShape({ from: 1 })).toBe(false);
    expect(isDiffShape({ to: 2 })).toBe(false);
    expect(isDiffShape({ a: 1, b: 2 })).toBe(false);
    expect(isDiffShape(null)).toBe(false);
    expect(isDiffShape('string')).toBe(false);
    expect(isDiffShape([])).toBe(false);
  });
});


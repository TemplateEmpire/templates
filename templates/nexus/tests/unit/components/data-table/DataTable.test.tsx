// @vitest-environment jsdom
import { afterEach, describe, it, expect, vi } from 'vitest';
import { cleanup, render, screen, fireEvent, act } from '@testing-library/react';
import { DataTable } from '@/components/data-table/DataTable';
import type { DataTableColumn, DataTableQuery, DataTableResult } from '@/lib/data-table/types';
import { sampleColumns, sampleUsers, buildSampleResult } from '../../../fixtures/data-table/sample';

const baseQuery: DataTableQuery = { page: 1, pageSize: 25, sort: [], search: '' };

describe('DataTable', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders header labels and one row per item', () => {
    const data = buildSampleResult(sampleUsers);
    render(
      <DataTable columns={sampleColumns} data={data} query={baseQuery} onQueryChange={() => {}} />,
    );
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Email')).toBeInTheDocument();
    expect(screen.getByText('Alice Anderson')).toBeInTheDocument();
    expect(screen.getByText('Bob Brown')).toBeInTheDocument();
    expect(screen.getByText('Carol Chen')).toBeInTheDocument();
  });

  it('renders the empty state when no rows', () => {
    const data: DataTableResult<{ id: string; email: string; name: string; role: 'admin' | 'user'; active: boolean }> = {
      items: [],
      meta: { total: 0, page: 1, pageSize: 25, hasMore: false },
    };
    render(
      <DataTable
        columns={sampleColumns}
        data={data}
        query={baseQuery}
        onQueryChange={() => {}}
        emptyMessage="No users yet"
      />,
    );
    expect(screen.getByText('No users yet')).toBeInTheDocument();
  });

  it('renders the loading state', () => {
    const data = buildSampleResult([]);
    render(
      <DataTable
        columns={sampleColumns}
        data={data}
        query={baseQuery}
        onQueryChange={() => {}}
        loading
      />,
    );
    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('clicking a sortable header emits onQueryChange with asc direction', () => {
    const data = buildSampleResult(sampleUsers);
    const onQueryChange = vi.fn();
    render(
      <DataTable columns={sampleColumns} data={data} query={baseQuery} onQueryChange={onQueryChange} />,
    );
    fireEvent.click(screen.getByText('Name'));
    expect(onQueryChange).toHaveBeenCalledWith(
      expect.objectContaining({
        sort: [{ column: 'name', direction: 'asc' }],
        page: 1,
      }),
    );
  });

  it('toggles asc -> desc when clicking the active sort header again', () => {
    const data = buildSampleResult(sampleUsers);
    const onQueryChange = vi.fn();
    const queryAsc: DataTableQuery = { ...baseQuery, sort: [{ column: 'name', direction: 'asc' }] };
    render(
      <DataTable columns={sampleColumns} data={data} query={queryAsc} onQueryChange={onQueryChange} />,
    );
    fireEvent.click(screen.getByText('Name'));
    expect(onQueryChange).toHaveBeenCalledWith(
      expect.objectContaining({ sort: [{ column: 'name', direction: 'desc' }] }),
    );
  });

  it('adds a secondary sort when shift-clicking another sortable header', () => {
    const data = buildSampleResult(sampleUsers);
    const onQueryChange = vi.fn();
    const queryAsc: DataTableQuery = { ...baseQuery, sort: [{ column: 'name', direction: 'asc' }] };
    render(
      <DataTable columns={sampleColumns} data={data} query={queryAsc} onQueryChange={onQueryChange} />,
    );
    fireEvent.click(screen.getByText('Email'), { shiftKey: true });
    expect(onQueryChange).toHaveBeenCalledWith(
      expect.objectContaining({
        sort: [
          { column: 'name', direction: 'asc' },
          { column: 'email', direction: 'asc' },
        ],
      }),
    );
  });

  it('does not emit onQueryChange when a non-sortable header is clicked', () => {
    const data = buildSampleResult(sampleUsers);
    const onQueryChange = vi.fn();
    render(
      <DataTable columns={sampleColumns} data={data} query={baseQuery} onQueryChange={onQueryChange} />,
    );
    fireEvent.click(screen.getByText('Active'));
    expect(onQueryChange).not.toHaveBeenCalled();
  });

  it('debounces the search input before emitting onQueryChange', async () => {
    vi.useFakeTimers();
    try {
      const data = buildSampleResult(sampleUsers);
      const onQueryChange = vi.fn();
      render(
        <DataTable columns={sampleColumns} data={data} query={baseQuery} onQueryChange={onQueryChange} />,
      );
      const input = screen.getByPlaceholderText('Search...') as HTMLInputElement;
      fireEvent.change(input, { target: { value: 'alice' } });
      expect(onQueryChange).not.toHaveBeenCalled();
      await act(async () => {
        await vi.advanceTimersByTimeAsync(310);
      });
      expect(onQueryChange).toHaveBeenCalledWith(
        expect.objectContaining({ search: 'alice', page: 1 }),
      );
    } finally {
      vi.useRealTimers();
    }
  });

  it('disables Previous on page 1 and Next when no more pages', () => {
    const data: DataTableResult<{ id: string; email: string; name: string; role: 'admin' | 'user'; active: boolean }> = {
      items: sampleUsers,
      meta: { total: 3, page: 1, pageSize: 25, hasMore: false },
    };
    render(
      <DataTable columns={sampleColumns} data={data} query={baseQuery} onQueryChange={() => {}} />,
    );
    expect((screen.getByText('Previous') as HTMLButtonElement).disabled).toBe(true);
    expect((screen.getByText('Next') as HTMLButtonElement).disabled).toBe(true);
  });

  it('clicking Next advances the page when hasMore', () => {
    const onQueryChange = vi.fn();
    const data: DataTableResult<{ id: string; email: string; name: string; role: 'admin' | 'user'; active: boolean }> = {
      items: sampleUsers,
      meta: { total: 50, page: 1, pageSize: 3, hasMore: true },
    };
    const query: DataTableQuery = { ...baseQuery, pageSize: 3 };
    render(
      <DataTable columns={sampleColumns} data={data} query={query} onQueryChange={onQueryChange} />,
    );
    fireEvent.click(screen.getByText('Next'));
    expect(onQueryChange).toHaveBeenCalledWith(expect.objectContaining({ page: 2 }));
  });

  it('uses formatter when provided', () => {
    interface Row { id: string; name: string; }
    const cols: DataTableColumn<Row>[] = [
      { id: 'name', label: 'Name', formatter: (row) => `*${row.name}*` },
    ];
    const data: DataTableResult<Row> = {
      items: [{ id: '1', name: 'Test' }],
      meta: { total: 1, page: 1, pageSize: 25, hasMore: false },
    };
    render(<DataTable columns={cols} data={data} query={baseQuery} onQueryChange={() => {}} />);
    expect(screen.getByText('*Test*')).toBeInTheDocument();
  });

  it('fires onRowClick with the clicked row', () => {
    const onRowClick = vi.fn();
    const data = buildSampleResult(sampleUsers);
    render(
      <DataTable
        columns={sampleColumns}
        data={data}
        query={baseQuery}
        onQueryChange={() => {}}
        onRowClick={onRowClick}
      />,
    );
    fireEvent.click(screen.getByText('Alice Anderson'));
    expect(onRowClick).toHaveBeenCalledWith(sampleUsers[0]);
  });

  it('supports generic inline editing for editable columns', () => {
    const data = buildSampleResult(sampleUsers);
    const onCellEdit = vi.fn();
    render(
      <DataTable
        columns={[{ id: 'name', label: 'Name', type: 'string', editable: true }]}
        data={data}
        query={baseQuery}
        onQueryChange={() => {}}
        onCellEdit={onCellEdit}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Edit Name for Alice Anderson' }));
    fireEvent.change(screen.getByLabelText('Edit Name'), { target: { value: 'Alice Admin' } });
    fireEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(onCellEdit).toHaveBeenCalledWith(
      sampleUsers[0],
      expect.objectContaining({ id: 'name' }),
      'Alice Admin',
    );
  });

  // --- Phase 4 B3 - selection ---------------------------

  it('renders a checkbox column when `selection` is provided and ticking a row checkbox calls onSelect', () => {
    const data = buildSampleResult(sampleUsers);
    const onSelect = vi.fn();
    render(
      <DataTable
        columns={sampleColumns}
        data={data}
        query={baseQuery}
        onQueryChange={() => {}}
        selection={{
          selected: new Set<string>(),
          onSelect,
          onSelectAllPage: vi.fn(),
        }}
      />,
    );
    // 1 header checkbox + 3 row checkboxes
    const rowBoxes = document.querySelectorAll('[data-slot="data-table-row-select"]');
    expect(rowBoxes.length).toBe(3);
    fireEvent.click(rowBoxes[0]!);
    expect(onSelect).toHaveBeenCalledWith('u1', true);
  });

  it('shows the bulk action bar when at least one row is selected', () => {
    const data = buildSampleResult(sampleUsers);
    render(
      <DataTable
        columns={sampleColumns}
        data={data}
        query={baseQuery}
        onQueryChange={() => {}}
        selection={{
          selected: new Set<string>(['u1', 'u2']),
          onSelect: vi.fn(),
          onSelectAllPage: vi.fn(),
          bulkActions: <button type="button">Suspend</button>,
        }}
      />,
    );
    expect(screen.getByRole('region', { name: /bulk actions/i })).toBeInTheDocument();
    expect(screen.getByText(/2 selected/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Suspend' })).toBeInTheDocument();
  });
});


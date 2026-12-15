// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, fireEvent, waitFor } from '@testing-library/react';
import { InviteUserModal } from '@/components/users/invite-user-modal';

afterEach(() => cleanup());

function setup(opts: { fetchOk?: boolean; errorMessage?: string } = {}) {
  const onOpenChange = vi.fn();
  const onInvited = vi.fn();
  const fetchWithAuth = vi.fn(async (input: string, init?: RequestInit) => {
    void input;
    void init;
    if (opts.fetchOk === false) {
      return new Response(
        JSON.stringify({ error: { message: opts.errorMessage ?? 'failed' } }),
        { status: 400, headers: { 'Content-Type': 'application/json' } },
      );
    }
    return new Response(JSON.stringify({ data: { userId: 'u-1' } }), {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    });
  }) as unknown as (input: string, init?: RequestInit) => Promise<Response>;

  render(
    <InviteUserModal
      open
      onOpenChange={onOpenChange}
      fetchWithAuth={fetchWithAuth}
      onInvited={onInvited}
    />,
  );

  return { onOpenChange, onInvited, fetchWithAuth };
}

describe('InviteUserModal', () => {
  it('renders the form with email + role fields', () => {
    setup();
    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/role/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /send invitation/i })).toBeInTheDocument();
  });

  it('submits to /api/admin/users/invite and calls onInvited on 201', async () => {
    const { fetchWithAuth, onInvited } = setup({ fetchOk: true });
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'newbie@example.com' } });
    fireEvent.change(screen.getByLabelText(/role/i), { target: { value: 'editor' } });
    fireEvent.submit(screen.getByRole('button', { name: /send invitation/i }).closest('form')!);

    await waitFor(() => {
      expect(fetchWithAuth).toHaveBeenCalledTimes(1);
    });
    const [url, init] = (fetchWithAuth as unknown as ReturnType<typeof vi.fn>).mock.calls[0]!;
    expect(url).toBe('/api/admin/users/invite');
    expect(init?.method).toBe('POST');
    const body = JSON.parse(init?.body as string);
    expect(body.email).toBe('newbie@example.com');
    expect(body.roleSlug).toBe('editor');

    await waitFor(() => {
      expect(onInvited).toHaveBeenCalled();
    });
  });

  it('surfaces server error message on 4xx', async () => {
    setup({ fetchOk: false, errorMessage: 'Email already exists' });
    fireEvent.change(screen.getByLabelText(/email/i), { target: { value: 'dup@example.com' } });
    fireEvent.submit(screen.getByRole('button', { name: /send invitation/i }).closest('form')!);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/email already exists/i);
    });
  });
});


// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { IntegrationsTab } from '@/components/settings/integrations-tab';

vi.mock('sonner', () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
    warning: vi.fn(),
  },
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function renderIntegrationsTab(overrides: Partial<Parameters<typeof IntegrationsTab>[0]> = {}) {
  return render(
    <IntegrationsTab
      integrationStatuses={[
        { name: 'stripe', label: 'Stripe', configured: true },
        { name: 'google', label: 'Google', configured: true },
        { name: 'github', label: 'GitHub', configured: true },
      ]}
      apiKeys={[]}
      webhooks={[]}
      connectedAccounts={[]}
      hasPassword={true}
      fetchWithAuth={vi.fn()}
      setApiKeys={vi.fn()}
      setWebhooks={vi.fn()}
      setConnectedAccounts={vi.fn()}
      {...overrides}
    />,
  );
}

describe('IntegrationsTab', () => {
  it('labels environment readiness as configured, not user-connected', () => {
    renderIntegrationsTab();

    expect(screen.getAllByText('Configured')).toHaveLength(3);
    expect(screen.queryByText('Connected')).not.toBeInTheDocument();
    expect(screen.getAllByText('Not connected')).toHaveLength(2);
  });

  it('does not render OAuth connect links until provider env vars are configured', () => {
    renderIntegrationsTab({
      integrationStatuses: [
        { name: 'stripe', label: 'Stripe', configured: true },
        { name: 'google', label: 'Google', configured: false },
        { name: 'github', label: 'GitHub', configured: true },
      ],
    });

    expect(screen.getByText('Provider not configured')).toBeInTheDocument();
    expect(screen.getAllByText('Not configured')).toHaveLength(2);
    const connectLinks = screen.getAllByRole('link', { name: 'Connect' });
    expect(connectLinks).toHaveLength(1);
    expect(connectLinks[0]).toHaveAttribute(
      'href',
      '/api/auth/oauth/github?redirect_uri=%2Fsettings%3Ftab%3Dintegrations',
    );
  });

  it('shows the one-time webhook signing secret after creation', async () => {
    const fetchWithAuth = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          id: 'wh_123',
          url: 'https://example.com/webhook',
          events: ['invoice.paid'],
          active: true,
          createdAt: '2026-01-01T00:00:00.000Z',
          secret: 'whsec_test_secret',
        },
      }),
    });

    renderIntegrationsTab({ fetchWithAuth });

    fireEvent.click(screen.getByRole('button', { name: /add webhook/i }));
    fireEvent.change(screen.getByLabelText('Webhook URL'), {
      target: { value: 'https://example.com/webhook' },
    });
    fireEvent.click(screen.getByLabelText('invoice.paid'));
    fireEvent.click(screen.getByRole('button', { name: /create webhook/i }));

    await waitFor(() => {
      expect(screen.getByText('whsec_test_secret')).toBeInTheDocument();
    });
    expect(fetchWithAuth).toHaveBeenCalledWith('/api/webhooks/user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        url: 'https://example.com/webhook',
        events: ['invoice.paid'],
      }),
    });
  });

  it('requires the current password to create an API key and sends it in the request', async () => {
    // Regression: the create-key route re-authenticates the current password
    // (sudo mode) for password accounts. The dialog must collect it and send
    // currentPassword, or key creation 403s with no way to recover in the UI.
    const fetchWithAuth = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          id: 'key_123',
          name: 'Production',
          prefix: 'app_live_abcd',
          key: 'app_live_abcd1234567890',
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      }),
    });

    renderIntegrationsTab({ fetchWithAuth });

    fireEvent.click(screen.getByRole('button', { name: /create key/i }));

    const createBtn = screen.getByRole('button', { name: /^create$/i });
    // Create stays disabled until BOTH name and password are provided.
    fireEvent.change(screen.getByLabelText('API key name'), { target: { value: 'Production' } });
    expect(createBtn).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Current password'), { target: { value: 'Password123!!' } });
    expect(createBtn).toBeEnabled();

    fireEvent.click(createBtn);

    await waitFor(() => {
      expect(screen.getByText('app_live_abcd1234567890')).toBeInTheDocument();
    });
    expect(fetchWithAuth).toHaveBeenCalledWith('/api/api-keys', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Production', currentPassword: 'Password123!!' }),
    });
  });

  it('sends a test webhook from the webhook list', async () => {
    const fetchWithAuth = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ data: { responseStatus: 204 } }),
    });

    renderIntegrationsTab({
      fetchWithAuth,
      webhooks: [
        {
          id: 'wh_123',
          url: 'https://example.com/webhook',
          events: ['invoice.paid'],
          active: true,
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
    });

    fireEvent.click(screen.getByRole('button', { name: /send test webhook/i }));

    await waitFor(() => {
      expect(fetchWithAuth).toHaveBeenCalledWith('/api/webhooks/user/wh_123/test', {
        method: 'POST',
      });
    });
  });
});

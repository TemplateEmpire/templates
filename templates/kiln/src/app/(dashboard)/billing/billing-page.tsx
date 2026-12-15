'use client';

import { useEffect, useState, useCallback } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ExternalLink, Check } from 'lucide-react';
import { toast } from 'sonner';
import { UsageIndicators, type UsageData } from './billing-usage-indicators';

interface Subscription {
  id: string;
  status: string;
  plan: { id: string; name: string; slug: string; priceMonthly: number };
  currentPeriodEnd: string | null;
  cancelledAt: string | null;
}

interface Invoice {
  id: string;
  amountCents: number;
  currency: string;
  status: string;
  pdfUrl: string | null;
  periodStart: string;
  periodEnd: string;
  createdAt: string;
}

interface Plan {
  id: string;
  name: string;
  slug: string;
  priceMonthly: number;
  priceAnnual: number;
  features: string[];
  limits: Record<string, number>;
}

interface PaymentMethod {
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
}

export function BillingClient() {
  const { isLoading: authLoading, isAuthenticated, fetchWithAuth, logout } = useAuth();
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [currentPlan, setCurrentPlan] = useState<{
    name: string;
    slug: string;
    priceMonthly: number;
  } | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [invoiceHasMore, setInvoiceHasMore] = useState(false);
  const [invoicePage, setInvoicePage] = useState(1);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [usage, setUsage] = useState<UsageData | null>(null);
  const [billingInterval, setBillingInterval] = useState<'monthly' | 'annual'>('monthly');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checkoutLoading, setCheckoutLoading] = useState<string | null>(null);
  const [portalLoading, setPortalLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod | null>(null);

  const fetchData = useCallback(async () => {
    if (authLoading || !isAuthenticated) return;

    try {
      setError(null);
      const [subRes, invRes, plansRes, usageRes, paymentMethodRes] = await Promise.all([
        fetchWithAuth('/api/billing/subscription'),
        fetchWithAuth('/api/billing/invoices?limit=20'),
        fetchWithAuth('/api/billing/plans'),
        fetchWithAuth('/api/billing/usage'),
        fetchWithAuth('/api/billing/payment-method'),
      ]);

      if (subRes.status === 401) {
        await logout();
        return;
      }

      if (subRes.ok) {
        const d = (await subRes.json()).data;
        setSubscription(d.subscription);
        setCurrentPlan(d.currentPlan);
      }
      if (invRes.ok) {
        const d = (await invRes.json()).data;
        setInvoices(d.invoices);
        setInvoiceHasMore(d.meta?.hasMore ?? false);
      }
      if (plansRes.ok) setPlans((await plansRes.json()).data.plans);
      if (usageRes.ok) setUsage((await usageRes.json()).data.usage);
      if (paymentMethodRes.ok) {
        setPaymentMethod((await paymentMethodRes.json()).data.paymentMethod);
      }
    } catch {
      setError('Failed to load billing data');
    } finally {
      setLoading(false);
    }
  }, [authLoading, isAuthenticated, fetchWithAuth, logout]);

  useEffect(() => {
    if (authLoading || !isAuthenticated) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Auth-gated client fetch pattern: effect triggers only after auth resolves; fetchData is a stable useCallback.
    fetchData();
  }, [authLoading, isAuthenticated, fetchData]);

  const handlePortal = async () => {
    setPortalLoading(true);
    try {
      const res = await fetchWithAuth('/api/billing/portal', { method: 'POST' });
      const body = await res.json().catch(() => null);
      if (res.ok && body?.data?.portalUrl) {
        window.location.href = body.data.portalUrl;
      } else {
        toast.error(body?.error?.message ?? 'Failed to open billing portal');
      }
    } finally {
      setPortalLoading(false);
    }
  };

  const handleCheckout = async (planId: string) => {
    setCheckoutLoading(planId);
    try {
      const res = await fetchWithAuth('/api/billing/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId, interval: billingInterval }),
      });
      const body = await res.json().catch(() => null);
      if (res.ok && body?.data?.checkoutUrl) {
        window.location.href = body.data.checkoutUrl;
      } else {
        toast.error(body?.error?.message ?? 'Failed to start checkout');
      }
    } finally {
      setCheckoutLoading(null);
    }
  };

  if (loading || authLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded bg-muted" />
        <div className="h-40 animate-pulse rounded-xl bg-muted" />
        <div className="h-64 animate-pulse rounded-xl bg-muted" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-12 text-center">
        <p className="text-muted-foreground">{error}</p>
        <button onClick={fetchData} className="mt-4 text-sm text-primary hover:underline">
          Try again
        </button>
      </div>
    );
  }

  const activePlan = subscription?.plan ?? currentPlan;
  const activePlanSlug = activePlan?.slug ?? 'free';
  const activePlanPriceMonthly = activePlan?.priceMonthly ?? 0;
  const hasActiveSubscription = subscription?.status === 'active';
  const currentPeriodEndDate = subscription?.currentPeriodEnd
    ? new Date(subscription.currentPeriodEnd).toLocaleDateString()
    : null;
  const cancelledAtDate = subscription?.cancelledAt
    ? new Date(subscription.cancelledAt).toLocaleDateString()
    : null;
  const periodLabel = subscription?.cancelledAt ? 'Ends' : 'Renews';
  const periodDate = cancelledAtDate ?? currentPeriodEndDate;

  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl tracking-tight">Billing</h1>

      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-semibold text-foreground">
                {activePlan?.name ?? 'Free'} Plan
              </h2>
              <Badge variant={subscription?.status === 'active' ? 'success' : 'outline'}>
                {subscription?.status ?? 'free tier'}
              </Badge>
            </div>
            {activePlan && activePlan.priceMonthly > 0 && (
              <p className="mt-1 text-sm text-muted-foreground">
                ${(activePlan.priceMonthly / 100).toFixed(0)}/mo
                {periodDate && <> &middot; {periodLabel} {periodDate}</>}
              </p>
            )}
            {subscription?.cancelledAt && (
              <p className="mt-1 text-sm text-destructive">
                Cancellation scheduled &middot; Access until {periodDate ?? 'N/A'}
              </p>
            )}
          </div>
          {subscription && (
            <Button variant="outline" size="sm" onClick={handlePortal} disabled={portalLoading}>
              <ExternalLink className="size-4" />
              {portalLoading ? 'Opening...' : 'Manage Subscription'}
            </Button>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Payment Method</h2>
            {paymentMethod ? (
              <p className="mt-1 text-sm text-muted-foreground">
                {paymentMethod.brand.toUpperCase()} ending {paymentMethod.last4} &middot; Expires{' '}
                {paymentMethod.expMonth}/{paymentMethod.expYear}
              </p>
            ) : (
              <p className="mt-1 text-sm text-muted-foreground">
                {subscription
                  ? 'Open the customer portal to add, update, or remove payment methods.'
                  : 'Choose a paid plan before adding a payment method.'}
              </p>
            )}
          </div>
          {subscription && (
            <Button variant="outline" size="sm" onClick={handlePortal} disabled={portalLoading}>
              <ExternalLink className="size-4" />
              {portalLoading ? 'Opening...' : 'Manage Payment Methods'}
            </Button>
          )}
        </div>
      </div>

      {usage && <UsageIndicators usage={usage} />}

      {plans.length > 0 && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-medium text-muted-foreground">Plans</h2>
            <div className="flex rounded-lg border border-border bg-card p-0.5 text-sm">
              <button
                onClick={() => setBillingInterval('monthly')}
                className={`rounded-md px-3 py-1 transition-colors ${
                  billingInterval === 'monthly'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingInterval('annual')}
                className={`rounded-md px-3 py-1 transition-colors ${
                  billingInterval === 'annual'
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Annual
              </button>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {plans.map((plan) => {
              const price = billingInterval === 'annual' ? plan.priceAnnual : plan.priceMonthly;
              const monthlyEquiv =
                billingInterval === 'annual'
                  ? Math.round(plan.priceAnnual / 12)
                  : plan.priceMonthly;
              const isCurrent = plan.slug === activePlanSlug;
              const isDowngrade =
                hasActiveSubscription && plan.priceMonthly < activePlanPriceMonthly;
              const isUpgrade = hasActiveSubscription && plan.priceMonthly > activePlanPriceMonthly;
              const usesPortal = isDowngrade || isUpgrade;
              const planActionLabel = isDowngrade
                ? 'Downgrade'
                : isUpgrade
                  ? 'Upgrade'
                  : price === 0
                    ? 'Free'
                    : 'Subscribe';

              return (
                <div
                  key={plan.id}
                  className={`rounded-xl border bg-card p-6 ${
                    isCurrent ? 'border-primary' : 'border-border'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold text-foreground">{plan.name}</h3>
                    {isCurrent && <Badge variant="success">Current</Badge>}
                  </div>
                  <p className="mt-2 text-2xl font-bold tabular-nums text-foreground">
                    {price === 0 ? 'Free' : `$${(monthlyEquiv / 100).toFixed(0)}`}
                    {price > 0 && (
                      <span className="text-sm font-normal text-muted-foreground">/mo</span>
                    )}
                  </p>
                  {billingInterval === 'annual' && price > 0 && (
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      ${(price / 100).toFixed(0)} billed annually
                    </p>
                  )}
                  <ul className="mt-4 space-y-2">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-muted-foreground">
                        <Check className="mt-0.5 size-3.5 shrink-0 text-primary" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6">
                    {isCurrent ? (
                      <Button variant="outline" size="sm" className="w-full" disabled>
                        Current Plan
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        className="w-full"
                        disabled={
                          checkoutLoading === plan.id ||
                          portalLoading ||
                          (!usesPortal && price === 0)
                        }
                        onClick={() => (usesPortal ? handlePortal() : handleCheckout(plan.id))}
                      >
                        {checkoutLoading === plan.id || (usesPortal && portalLoading)
                          ? 'Redirecting...'
                          : planActionLabel}
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div>
        <h2 className="mb-4 text-sm font-medium text-muted-foreground">Invoice History</h2>
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="px-4 py-3 text-left font-medium text-muted-foreground">Date</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Amount</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground">Status</th>
                <th className="px-4 py-3 text-right font-medium text-muted-foreground" />
              </tr>
            </thead>
            <tbody>
              {invoices.map((inv) => (
                <tr key={inv.id} className="border-b border-border/50 last:border-b-0">
                  <td className="px-4 py-3 text-foreground">
                    {new Date(inv.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-muted-foreground">
                    ${(inv.amountCents / 100).toFixed(2)} {inv.currency.toUpperCase()}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Badge variant={inv.status === 'paid' ? 'success' : 'warning'}>
                      {inv.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {inv.pdfUrl && (
                      <a
                        href={inv.pdfUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-primary hover:underline"
                      >
                        Download
                      </a>
                    )}
                  </td>
                </tr>
              ))}
              {invoices.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                    No invoices yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {invoiceHasMore && (
          <div className="mt-3 text-center">
            <Button
              variant="outline"
              size="sm"
              onClick={async () => {
                const nextPage = invoicePage + 1;
                const res = await fetchWithAuth(`/api/billing/invoices?limit=20&page=${nextPage}`);
                if (res.ok) {
                  const d = (await res.json()).data;
                  setInvoices((prev) => [...prev, ...d.invoices]);
                  setInvoiceHasMore(d.meta?.hasMore ?? false);
                  setInvoicePage(nextPage);
                }
              }}
            >
              Load more invoices
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

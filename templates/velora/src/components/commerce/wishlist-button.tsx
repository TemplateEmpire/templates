'use client';

import { useState } from 'react';
import { toast } from 'sonner';
import { Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';

function getErrorMessage(body: unknown, fallback: string) {
  if (
    body &&
    typeof body === 'object' &&
    'error' in body &&
    body.error &&
    typeof body.error === 'object' &&
    'message' in body.error &&
    typeof body.error.message === 'string'
  ) {
    return body.error.message;
  }
  return fallback;
}

export function WishlistButton({
  productSlug,
  variant = 'outline',
}: {
  productSlug: string;
  variant?: 'outline' | 'ghost';
}) {
  const { fetchWithAuth, isAuthenticated } = useAuth();
  const [saved, setSaved] = useState(false);
  const [pending, setPending] = useState(false);

  async function toggle() {
    if (!isAuthenticated) {
      toast.info('Sign in to save wishlist items.');
      return;
    }

    const nextSaved = !saved;
    setPending(true);
    const response = await fetchWithAuth('/api/store/wishlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        productSlug,
        saved: nextSaved,
      }),
    });
    setPending(false);

    const body = await response.json().catch(() => null);
    if (!response.ok) {
      toast.error(getErrorMessage(body, 'Wishlist update failed'));
      return;
    }

    setSaved(nextSaved);
    toast.success(nextSaved ? 'Saved to wishlist' : 'Removed from wishlist');
  }

  return (
    <Button
      type="button"
      variant={variant}
      disabled={pending}
      onClick={() => void toggle()}
      aria-pressed={saved}
      aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
    >
      <Heart className={saved ? 'fill-current' : ''} aria-hidden="true" />
      <span className="sr-only">{saved ? 'Saved' : 'Wishlist'}</span>
    </Button>
  );
}

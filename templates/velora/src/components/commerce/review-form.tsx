'use client';

import { useState } from 'react';
import type { FormEvent } from 'react';
import { Button } from '@/components/ui/button';

export function ReviewForm({ productSlug }: { productSlug: string }) {
  const [author, setAuthor] = useState('');
  const [rating, setRating] = useState('5');
  const [body, setBody] = useState('');
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage(null);
    setError(null);

    try {
      const response = await fetch('/api/store/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productSlug, author, rating: Number(rating), body }),
      });
      const payload = await response.json();
      if (!response.ok) {
        const apiError = payload?.error?.message ?? 'Review could not be submitted.';
        throw new Error(apiError);
      }
      setAuthor('');
      setRating('5');
      setBody('');
      setMessage(payload?.data?.message ?? 'Review submitted for moderation.');
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Review could not be submitted.');
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submitReview} className="mt-5 space-y-3 rounded-md border border-border p-4">
      <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_120px]">
        <label htmlFor="review-author" className="space-y-1 text-sm font-medium text-foreground">
          Name
          <input
            id="review-author"
            required
            minLength={2}
            maxLength={120}
            value={author}
            onChange={(event) => setAuthor(event.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
            placeholder="Alex Shopper"
          />
        </label>
        <label htmlFor="review-rating" className="space-y-1 text-sm font-medium text-foreground">
          Rating
          <select
            id="review-rating"
            value={rating}
            onChange={(event) => setRating(event.target.value)}
            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          >
            <option value="5">5 stars</option>
            <option value="4">4 stars</option>
            <option value="3">3 stars</option>
            <option value="2">2 stars</option>
            <option value="1">1 star</option>
          </select>
        </label>
      </div>
      <label htmlFor="review-body" className="space-y-1 text-sm font-medium text-foreground">
        Review
        <textarea
          id="review-body"
          required
          minLength={12}
          maxLength={800}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          className="min-h-28 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
          placeholder="Share what worked well about this product."
        />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? 'Submitting...' : 'Submit review'}
        </Button>
        {message && <p className="text-sm text-secondary">{message}</p>}
        {error && <p className="text-sm text-destructive">{error}</p>}
      </div>
    </form>
  );
}

'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import type { BlogCommentViewModel } from './blog-types';

interface BlogCommentsProps {
  slug: string;
  comments: BlogCommentViewModel[];
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date(value));
}

export function BlogComments({ slug, comments }: BlogCommentsProps): React.ReactElement {
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [body, setBody] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submitComment(event: React.FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch(`/api/blog/${slug}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ displayName, email: email || null, body }),
      });
      if (!response.ok) {
        setError('Comment could not be submitted');
        return;
      }
      setDisplayName('');
      setEmail('');
      setBody('');
      setMessage('Comment submitted for moderation.');
    } catch {
      setError('Comment could not be submitted');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mt-14 border-t pt-8" aria-labelledby="comments-heading">
      <h2 id="comments-heading" className="font-display text-2xl font-semibold">
        Comments
      </h2>

      <div className="mt-5 space-y-4">
        {comments.length === 0 ? (
          <p className="text-sm text-muted-foreground">No approved comments yet.</p>
        ) : comments.map((comment) => (
          <article key={comment.id} className="rounded-lg border bg-card p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-semibold">{comment.displayName}</h3>
              <time dateTime={comment.createdAt} className="text-xs text-muted-foreground">
                {formatDate(comment.createdAt)}
              </time>
            </div>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">{comment.body}</p>
          </article>
        ))}
      </div>

      <form onSubmit={submitComment} className="mt-6 grid gap-3 rounded-lg border bg-card p-4">
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-medium">
            Name
            <Input value={displayName} onChange={(event) => setDisplayName(event.target.value)} required />
          </label>
          <label className="grid gap-1 text-sm font-medium">
            Email
            <Input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          </label>
        </div>
        <label className="grid gap-1 text-sm font-medium">
          Comment
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            required
            className="min-h-28 resize-y rounded-md border border-input bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
          />
        </label>
        {message && <p role="status" className="text-sm text-muted-foreground">{message}</p>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="w-fit" disabled={submitting}>
          {submitting ? 'Submitting...' : 'Submit comment'}
        </Button>
      </form>
    </section>
  );
}

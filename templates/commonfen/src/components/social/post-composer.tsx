'use client';

import { useRef, useState } from 'react';
import { toast } from 'sonner';
import { ImagePlus, X, Globe, Users } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Avatar } from './avatar';
import type { Author, PostWithAuthor } from './use-feed';

// Inline composer for the home feed. Textarea + optional image + visibility.
// On submit creates the post via POST /api/posts then bubbles the full
// PostWithAuthor up so the parent feed can prepend it without a refetch.

const MAX_LENGTH = 5000;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB per validators

type Visibility = 'public' | 'followers';

interface PostComposerProps {
  /** Current signed-in user — needed to display the avatar and to build the author of the new post. */
  viewer: Author;
  onPosted: (post: PostWithAuthor) => void;
}

export function PostComposer({ viewer, onPosted }: PostComposerProps) {
  const { fetchWithAuth } = useAuth();
  const [content, setContent] = useState('');
  const [visibility, setVisibility] = useState<Visibility>('public');
  const [image, setImage] = useState<{ file: File; previewUrl: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const remaining = MAX_LENGTH - content.length;
  const canSubmit = content.trim().length > 0 && content.length <= MAX_LENGTH && !submitting;

  const pickImage = () => fileInputRef.current?.click();

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_IMAGE_BYTES) {
      toast.error('Image is larger than 5 MB');
      return;
    }
    const previewUrl = URL.createObjectURL(file);
    setImage({ file, previewUrl });
  };

  const removeImage = () => {
    if (image) URL.revokeObjectURL(image.previewUrl);
    setImage(null);
  };

  const submit = async () => {
    if (!canSubmit) return;
    setSubmitting(true);

    try {
      let uploadedImageUrl: string | null = null;
      if (image) {
        const form = new FormData();
        form.append('file', image.file);
        const uploadRes = await fetchWithAuth('/api/upload', {
          method: 'POST',
          body: form,
        });
        if (!uploadRes.ok) {
          const err = await uploadRes.json().catch(() => ({}));
          toast.error(err.error?.message ?? 'Image upload failed');
          return;
        }
        const uploadJson = await uploadRes.json();
        uploadedImageUrl = (uploadJson.data?.url ?? uploadJson.url) as string;
      }

      const res = await fetchWithAuth('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: content.trim(),
          visibility,
          imageUrl: uploadedImageUrl,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        toast.error(err.error?.message ?? 'Could not post');
        return;
      }

      const json = await res.json();
      const created = (json.data ?? json) as Omit<PostWithAuthor, 'author'>;

      onPosted({ ...created, author: viewer });
      setContent('');
      removeImage();
      setVisibility('public');
    } catch {
      toast.error('Network error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      submit();
    }
  };

  return (
    <div className="rounded-3xl border border-border/60 bg-card p-5 sm:p-6">
      <div className="flex gap-3">
        <Avatar
          id={viewer.id}
          name={viewer.name}
          avatarUrl={viewer.avatarUrl}
          size={40}
          linkTo={`/users/${viewer.id}`}
        />
        <div className="min-w-0 flex-1">
          <textarea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="What would you like to share?"
            aria-label="New post"
            maxLength={MAX_LENGTH}
            className="w-full resize-none bg-transparent text-base leading-relaxed text-foreground placeholder:text-muted-foreground"
          />

          {image && (
            <div className="relative mt-3 inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.previewUrl}
                alt=""
                className="max-h-64 rounded-2xl border border-border/40 object-cover"
              />
              <button
                type="button"
                onClick={removeImage}
                className="absolute -top-2 -right-2 rounded-full bg-background p-1 shadow-md ring-1 ring-border"
                aria-label="Remove image"
              >
                <X className="size-3.5" />
              </button>
            </div>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-border/40 pt-3">
            <button
              type="button"
              onClick={pickImage}
              disabled={!!image || submitting}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted disabled:opacity-50"
            >
              <ImagePlus className="size-3.5" />
              Image
            </button>

            <button
              type="button"
              aria-label={visibility === 'public' ? 'Who can see this: public. Change to followers only' : 'Who can see this: followers only. Change to public'}
              onClick={() => setVisibility((v) => (v === 'public' ? 'followers' : 'public'))}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/60 bg-background px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted"
              title={
                visibility === 'public'
                  ? 'Anyone can see this post'
                  : 'Only your followers can see this post'
              }
            >
              {visibility === 'public' ? (
                <>
                  <Globe className="size-3.5" />
                  Public
                </>
              ) : (
                <>
                  <Users className="size-3.5" />
                  Followers only
                </>
              )}
            </button>

            <span
              className={`ml-auto text-xs tabular-nums ${
                remaining < 100 ? 'text-accent' : 'text-muted-foreground'
              }`}
            >
              {remaining.toLocaleString('en-GB')} left
            </span>

            <button
              type="button"
              onClick={submit}
              disabled={!canSubmit}
              className="inline-flex items-center rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground transition-all hover:bg-primary/90 disabled:opacity-50"
            >
              {submitting ? 'Posting…' : 'Post'}
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            onChange={handleFile}
            className="hidden"
          />
        </div>
      </div>
    </div>
  );
}
